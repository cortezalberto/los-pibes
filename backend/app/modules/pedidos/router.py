"""Pedidos router — order creation, listing, detail, FSM transitions, and admin."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.dependencies import get_current_user, require_role
from app.modules.pedidos import service
from app.modules.pedidos.schemas import (
    AdminPedidoListItem,
    AvanzarEstadoRequest,
    CancelarPedidoRequest,
    CrearPedidoRequest,
    PaginatedAdminPedidoResponse,
    PaginatedPedidoResponse,
    PedidoResponse,
    ValidateCartRequest,
    ValidateCartResponse,
)

router = APIRouter()


# ------------------------------------------------------------------
# Cart validation (pre-checkout)
# ------------------------------------------------------------------


@router.post("/validate-cart", response_model=ValidateCartResponse)
async def validate_cart(
    body: ValidateCartRequest,
    session: AsyncSession = Depends(get_session),
    _current_user: dict = Depends(get_current_user),
) -> ValidateCartResponse:
    """Validate cart items against current stock and prices."""
    return await service.validate_cart(session, body)


# ------------------------------------------------------------------
# Admin endpoints — MUST be before /{pedido_id} to avoid route conflict
# ------------------------------------------------------------------


@router.get("/admin/all", response_model=PaginatedAdminPedidoResponse)
async def list_all_orders(
    page: int = Query(default=1, ge=1),
    size: int = Query(default=20, ge=1, le=100),
    estado: str | None = Query(default=None),
    session: AsyncSession = Depends(get_session),
    _current_user: dict = Depends(require_role(["ADMIN", "PEDIDOS"])),
) -> PaginatedAdminPedidoResponse:
    """List all orders (admin/pedidos role). Optional ?estado= filter."""
    return await service.list_all_orders(session, page, size, estado)


# ------------------------------------------------------------------
# Order CRUD
# ------------------------------------------------------------------


@router.post("/", response_model=PedidoResponse, status_code=201)
async def create_pedido(
    body: CrearPedidoRequest,
    session: AsyncSession = Depends(get_session),
    current_user: dict = Depends(get_current_user),
) -> PedidoResponse:
    """Create a new order (authenticated user)."""
    result = await service.create_order(session, current_user["id"], body)
    await session.commit()
    return result


@router.get("/", response_model=PaginatedPedidoResponse)
async def list_pedidos(
    page: int = Query(default=1, ge=1),
    size: int = Query(default=20, ge=1, le=100),
    session: AsyncSession = Depends(get_session),
    current_user: dict = Depends(get_current_user),
) -> PaginatedPedidoResponse:
    """List orders for the authenticated user (paginated)."""
    return await service.list_orders(session, current_user["id"], page, size)


@router.get("/{pedido_id}", response_model=PedidoResponse)
async def get_pedido(
    pedido_id: int,
    session: AsyncSession = Depends(get_session),
    current_user: dict = Depends(get_current_user),
) -> PedidoResponse:
    """Get order detail (ownership enforced)."""
    return await service.get_order_detail(session, current_user["id"], pedido_id)


# ------------------------------------------------------------------
# FSM — State transitions (Sprint 6)
# ------------------------------------------------------------------


@router.patch("/{pedido_id}/avanzar", response_model=PedidoResponse)
async def avanzar_estado(
    pedido_id: int,
    body: AvanzarEstadoRequest,
    session: AsyncSession = Depends(get_session),
    current_user: dict = Depends(require_role(["ADMIN", "PEDIDOS"])),
) -> PedidoResponse:
    """Advance order to next state (ADMIN/PEDIDOS role required)."""
    result = await service.avanzar_estado(
        session,
        pedido_id,
        body.estado_destino,
        current_user["id"],
        current_user["roles"],
        body.comentario,
    )
    await session.commit()
    return result


@router.patch("/{pedido_id}/cancelar", response_model=PedidoResponse)
async def cancelar_pedido(
    pedido_id: int,
    body: CancelarPedidoRequest,
    session: AsyncSession = Depends(get_session),
    current_user: dict = Depends(get_current_user),
) -> PedidoResponse:
    """Cancel order (ownership or ADMIN/PEDIDOS role)."""
    # Determine if current user is the order owner (service will verify)
    from app.modules.pedidos.repository import PedidoRepository

    repo = PedidoRepository(session)
    pedido = await repo.get_by_id(pedido_id)
    if pedido is None:
        from app.core.exceptions import NotFoundError

        raise NotFoundError("Pedido", pedido_id)

    is_owner = pedido.usuario_id == current_user["id"]

    result = await service.cancelar_pedido(
        session,
        pedido_id,
        current_user["id"],
        current_user["roles"],
        is_owner,
        body.comentario,
    )
    await session.commit()
    return result
