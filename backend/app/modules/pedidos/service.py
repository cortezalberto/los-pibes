"""Pedidos service — cart validation, atomic order creation, FSM transitions."""

from datetime import datetime

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ForbiddenError, NotFoundError, ValidationError
from app.modules.direcciones.model import DireccionEntrega
from app.modules.direcciones.repository import DireccionRepository
from app.modules.pedidos.fsm import (
    CANCEL_PERMISSIONS,
    TERMINAL_STATES,
    can_cancel,
    get_allowed_transitions,
    validate_transition,
)
from app.modules.pedidos.model import (
    DetallePedido,
    HistorialEstadoPedido,
    Pedido,
)
from app.modules.pedidos.repository import PedidoRepository
from app.modules.pedidos.schemas import (
    AdminPedidoListItem,
    CartItemInput,
    CrearPedidoRequest,
    DetallePedidoResponse,
    HistorialResponse,
    PaginatedAdminPedidoResponse,
    PaginatedPedidoResponse,
    PedidoListItem,
    PedidoResponse,
    ValidateCartItem,
    ValidateCartItemResult,
    ValidateCartRequest,
    ValidateCartResponse,
)
from app.modules.productos.model import Producto


# ------------------------------------------------------------------
# Response builders
# ------------------------------------------------------------------


def _build_pedido_response(pedido: Pedido) -> PedidoResponse:
    """Build a full PedidoResponse from a Pedido with loaded relationships."""
    detalles = [
        DetallePedidoResponse(
            id=d.id,  # type: ignore[arg-type]
            producto_id=d.producto_id,
            nombre_snapshot=d.nombre_snapshot,
            precio_snapshot=float(d.precio_snapshot),
            cantidad=d.cantidad,
            subtotal=float(d.subtotal),
            personalizacion=d.personalizacion,
        )
        for d in pedido.detalles
    ]
    historial = [
        HistorialResponse(
            id=h.id,  # type: ignore[arg-type]
            estado_codigo=h.estado_codigo,
            usuario_id=h.usuario_id,
            comentario=h.comentario,
            creado_en=h.creado_en,
        )
        for h in pedido.historial
    ]
    return PedidoResponse(
        id=pedido.id,  # type: ignore[arg-type]
        usuario_id=pedido.usuario_id,
        estado_codigo=pedido.estado_codigo,
        forma_pago_codigo=pedido.forma_pago_codigo,
        direccion_id=pedido.direccion_id,
        costo_envio=float(pedido.costo_envio),
        total=float(pedido.total),
        direccion_snapshot=pedido.direccion_snapshot,
        notas=pedido.notas,
        creado_en=pedido.creado_en,
        actualizado_en=pedido.actualizado_en,
        detalles=detalles,
        historial=historial,
    )


# ------------------------------------------------------------------
# Cart validation (pre-checkout)
# ------------------------------------------------------------------


async def validate_cart(
    session: AsyncSession, data: ValidateCartRequest
) -> ValidateCartResponse:
    """Validate cart items against current stock and prices (no locks)."""
    from sqlalchemy import select

    results: list[ValidateCartItemResult] = []
    all_valid = True

    for item in data.items:
        query = select(Producto).where(
            Producto.id == item.producto_id,
            Producto.eliminado_en.is_(None),
        )
        result = await session.execute(query)
        producto = result.scalar_one_or_none()

        if producto is None:
            results.append(
                ValidateCartItemResult(
                    producto_id=item.producto_id,
                    nombre="[producto no encontrado]",
                    stock_disponible=0,
                    precio_actual=0,
                    precio_esperado=item.precio_esperado,
                    stock_suficiente=False,
                    precio_cambiado=True,
                )
            )
            all_valid = False
            continue

        stock_ok = producto.stock_cantidad >= item.cantidad
        precio_actual = float(producto.precio_base)
        precio_changed = abs(precio_actual - item.precio_esperado) > 0.01

        if not stock_ok or precio_changed:
            all_valid = False

        results.append(
            ValidateCartItemResult(
                producto_id=item.producto_id,
                nombre=producto.nombre,
                stock_disponible=producto.stock_cantidad,
                precio_actual=precio_actual,
                precio_esperado=item.precio_esperado,
                stock_suficiente=stock_ok,
                precio_cambiado=precio_changed,
            )
        )

    return ValidateCartResponse(valid=all_valid, items=results)


# ------------------------------------------------------------------
# Atomic order creation
# ------------------------------------------------------------------


async def create_order(
    session: AsyncSession, user_id: int, data: CrearPedidoRequest
) -> PedidoResponse:
    """Create an order atomically with row-level locking on products.

    Steps:
    1. Lock product rows with SELECT FOR UPDATE
    2. Verify stock availability
    3. Verify address ownership
    4. Create order with snapshots
    5. DO NOT decrement stock (Sprint 6)
    """
    repo = PedidoRepository(session)

    # 1. Collect product IDs and lock rows
    producto_ids = [item.producto_id for item in data.items]
    productos = await repo.get_productos_for_update(producto_ids)

    # Build lookup by ID
    producto_map: dict[int, Producto] = {p.id: p for p in productos}  # type: ignore[misc]

    # Verify all products exist
    missing = [pid for pid in producto_ids if pid not in producto_map]
    if missing:
        raise NotFoundError("Producto", ", ".join(str(m) for m in missing))

    # 2. Verify stock for each item
    insufficient: list[str] = []
    for item in data.items:
        producto = producto_map[item.producto_id]
        if producto.stock_cantidad < item.cantidad:
            insufficient.append(
                f"{producto.nombre} (disponible: {producto.stock_cantidad}, "
                f"solicitado: {item.cantidad})"
            )

    if insufficient:
        raise ValidationError(
            f"Stock insuficiente: {'; '.join(insufficient)}",
            field="items",
        )

    # 3. Verify address ownership
    dir_repo = DireccionRepository(session)
    direccion = await dir_repo.get_by_id_and_user(data.direccion_id, user_id)
    if direccion is None:
        raise NotFoundError("DireccionEntrega", data.direccion_id)

    # 4. Build address snapshot
    direccion_snapshot = {
        "calle": direccion.calle,
        "numero": direccion.numero,
        "piso": direccion.piso,
        "departamento": direccion.departamento,
        "ciudad": direccion.ciudad,
        "codigo_postal": direccion.codigo_postal,
        "referencia": direccion.referencia,
    }

    # 5. Create pedido (total=0 initially, updated after line items)
    pedido = Pedido(
        usuario_id=user_id,
        estado_codigo="PENDIENTE",
        forma_pago_codigo=data.forma_pago_codigo,
        direccion_id=data.direccion_id,
        costo_envio=0,
        total=0,
        direccion_snapshot=direccion_snapshot,
        notas=data.notas,
    )
    pedido = await repo.create_pedido(pedido)

    # 6. Create line items with snapshots
    total = 0.0
    for item in data.items:
        producto = producto_map[item.producto_id]
        precio = float(producto.precio_base)
        subtotal = precio * item.cantidad
        total += subtotal

        personalizacion = None
        if item.exclusiones:
            personalizacion = {"exclusiones": item.exclusiones}

        detalle = DetallePedido(
            pedido_id=pedido.id,  # type: ignore[arg-type]
            producto_id=item.producto_id,
            nombre_snapshot=producto.nombre,
            precio_snapshot=precio,
            cantidad=item.cantidad,
            subtotal=subtotal,
            personalizacion=personalizacion,
        )
        await repo.create_detalle(detalle)

    # 7. Update total
    pedido.total = total
    pedido.actualizado_en = datetime.utcnow()
    await session.flush()

    # 8. Create initial history entry
    historial = HistorialEstadoPedido(
        pedido_id=pedido.id,  # type: ignore[arg-type]
        estado_codigo="PENDIENTE",
        usuario_id=user_id,
        comentario="Pedido creado",
    )
    await repo.create_historial(historial)

    # 9. DO NOT decrement stock — that's Sprint 6

    # 10. Reload with relationships for response
    await session.flush()
    loaded_pedido = await repo.get_by_id(pedido.id)  # type: ignore[arg-type]
    return _build_pedido_response(loaded_pedido)  # type: ignore[arg-type]


# ------------------------------------------------------------------
# List orders
# ------------------------------------------------------------------


async def list_orders(
    session: AsyncSession, user_id: int, page: int = 1, size: int = 20
) -> PaginatedPedidoResponse:
    """List orders for a user, paginated."""
    repo = PedidoRepository(session)
    result = await repo.list_by_user(user_id, page, size)

    items = [
        PedidoListItem(
            id=p.id,  # type: ignore[arg-type]
            estado_codigo=p.estado_codigo,
            forma_pago_codigo=p.forma_pago_codigo,
            total=float(p.total),
            creado_en=p.creado_en,
            item_count=len(p.detalles),
        )
        for p in result["items"]
    ]

    return PaginatedPedidoResponse(
        items=items,
        total=result["total"],
        page=result["page"],
        size=result["size"],
        pages=result["pages"],
    )


# ------------------------------------------------------------------
# Order detail
# ------------------------------------------------------------------


async def get_order_detail(
    session: AsyncSession, user_id: int, order_id: int
) -> PedidoResponse:
    """Get order detail with ownership check."""
    repo = PedidoRepository(session)
    pedido = await repo.get_by_id(order_id)

    if pedido is None:
        raise NotFoundError("Pedido", order_id)

    if pedido.usuario_id != user_id:
        raise ForbiddenError("ver este pedido")

    return _build_pedido_response(pedido)


# ------------------------------------------------------------------
# Stock management helper (Sprint 6)
# ------------------------------------------------------------------


async def _manage_stock_for_transition(
    session: AsyncSession,
    pedido: Pedido,
    from_state: str,
    to_state: str,
) -> None:
    """Atomically adjust stock for state transitions.

    - PENDIENTE → CONFIRMADO: decrement stock (SELECT FOR UPDATE each product).
    - (CONFIRMADO|EN_PREP) → CANCELADO: restore stock (increment back).
    """
    repo = PedidoRepository(session)

    should_decrement = from_state == "PENDIENTE" and to_state == "CONFIRMADO"
    should_restore = (
        from_state in ("CONFIRMADO", "EN_PREP") and to_state == "CANCELADO"
    )

    if not should_decrement and not should_restore:
        return

    # Collect product IDs from detalles — ORDER BY id to prevent deadlocks
    producto_ids = sorted({d.producto_id for d in pedido.detalles})
    productos = await repo.get_productos_for_update(producto_ids)
    producto_map = {p.id: p for p in productos}

    for detalle in pedido.detalles:
        producto = producto_map.get(detalle.producto_id)
        if producto is None:
            continue  # product may have been deleted — skip

        if should_decrement:
            if producto.stock_cantidad < detalle.cantidad:
                raise ValidationError(
                    f"Stock insuficiente para {producto.nombre} "
                    f"(disponible: {producto.stock_cantidad}, "
                    f"requerido: {detalle.cantidad})",
                    field="stock",
                )
            producto.stock_cantidad -= detalle.cantidad
        elif should_restore:
            producto.stock_cantidad += detalle.cantidad

        producto.actualizado_en = datetime.utcnow()

    await session.flush()


# ------------------------------------------------------------------
# FSM — avanzar estado (Sprint 6)
# ------------------------------------------------------------------


async def avanzar_estado(
    session: AsyncSession,
    pedido_id: int,
    estado_destino: str,
    actor_id: int,
    actor_roles: list[str],
    comentario: str | None = None,
) -> PedidoResponse:
    """Advance order to the next state with FSM validation and stock management."""
    repo = PedidoRepository(session)
    pedido = await repo.get_by_id(pedido_id)

    if pedido is None:
        raise NotFoundError("Pedido", pedido_id)

    current = pedido.estado_codigo

    if not validate_transition(current, estado_destino):
        allowed = get_allowed_transitions(current)
        raise ValidationError(
            f"Transición inválida: {current} → {estado_destino}. "
            f"Transiciones permitidas: {allowed}",
            field="estado_destino",
        )

    # Stock management (decrement on confirm, restore on cancel)
    await _manage_stock_for_transition(session, pedido, current, estado_destino)

    # Update state
    pedido.estado_codigo = estado_destino
    pedido.actualizado_en = datetime.utcnow()

    # Create history entry
    historial = HistorialEstadoPedido(
        pedido_id=pedido.id,  # type: ignore[arg-type]
        estado_codigo=estado_destino,
        usuario_id=actor_id,
        comentario=comentario or f"Estado cambiado: {current} → {estado_destino}",
    )
    await repo.create_historial(historial)

    await session.flush()

    # Reload with relationships
    loaded = await repo.get_by_id(pedido.id)  # type: ignore[arg-type]
    return _build_pedido_response(loaded)  # type: ignore[arg-type]


# ------------------------------------------------------------------
# FSM — cancelar pedido (Sprint 6)
# ------------------------------------------------------------------


async def cancelar_pedido(
    session: AsyncSession,
    pedido_id: int,
    actor_id: int,
    actor_roles: list[str],
    is_owner: bool,
    comentario: str | None = None,
) -> PedidoResponse:
    """Cancel an order with permission checks and stock restoration."""
    repo = PedidoRepository(session)
    pedido = await repo.get_by_id(pedido_id)

    if pedido is None:
        raise NotFoundError("Pedido", pedido_id)

    current = pedido.estado_codigo

    if current in TERMINAL_STATES:
        raise ValidationError(
            f"El pedido ya está en estado terminal: {current}",
            field="estado_codigo",
        )

    # Permission check
    # For PENDIENTE: owner can cancel, or ADMIN/PEDIDOS
    # For other states: only specific roles (see CANCEL_PERMISSIONS)
    has_role_permission = can_cancel(current, actor_roles)
    owner_can_cancel = current == "PENDIENTE" and is_owner

    if not has_role_permission and not owner_can_cancel:
        raise ForbiddenError(
            f"cancelar un pedido en estado {current}"
        )

    # Stock management (restore if was confirmed or in preparation)
    await _manage_stock_for_transition(session, pedido, current, "CANCELADO")

    # Update state
    pedido.estado_codigo = "CANCELADO"
    pedido.actualizado_en = datetime.utcnow()

    # Create history entry
    historial = HistorialEstadoPedido(
        pedido_id=pedido.id,  # type: ignore[arg-type]
        estado_codigo="CANCELADO",
        usuario_id=actor_id,
        comentario=comentario or f"Pedido cancelado desde estado {current}",
    )
    await repo.create_historial(historial)

    await session.flush()

    # Reload with relationships
    loaded = await repo.get_by_id(pedido.id)  # type: ignore[arg-type]
    return _build_pedido_response(loaded)  # type: ignore[arg-type]


# ------------------------------------------------------------------
# Admin — list all orders (Sprint 6)
# ------------------------------------------------------------------


async def list_all_orders(
    session: AsyncSession,
    page: int = 1,
    size: int = 20,
    estado_filter: str | None = None,
) -> PaginatedAdminPedidoResponse:
    """List all orders (admin) with optional estado filter."""
    repo = PedidoRepository(session)
    result = await repo.list_all(page, size, estado_filter)

    items = [
        AdminPedidoListItem(
            id=p.id,  # type: ignore[arg-type]
            usuario_id=p.usuario_id,
            estado_codigo=p.estado_codigo,
            forma_pago_codigo=p.forma_pago_codigo,
            total=float(p.total),
            creado_en=p.creado_en,
            item_count=len(p.detalles),
        )
        for p in result["items"]
    ]

    return PaginatedAdminPedidoResponse(
        items=items,
        total=result["total"],
        page=result["page"],
        size=result["size"],
        pages=result["pages"],
    )
