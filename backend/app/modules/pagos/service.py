"""Pagos service — preference creation, webhook processing, status queries."""

import logging
import uuid

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ForbiddenError, NotFoundError, ValidationError
from app.modules.pagos import mp_client
from app.modules.pagos.model import Pago
from app.modules.pagos.repository import PagoRepository
from app.modules.pagos.schemas import PagoStatusResponse, PreferenceResponse
from app.modules.pedidos.repository import PedidoRepository
from app.modules.pedidos.service import avanzar_estado

logger = logging.getLogger("foodstore.pagos")


# ------------------------------------------------------------------
# Create MP preference
# ------------------------------------------------------------------


async def create_preference(
    session: AsyncSession, user_id: int, pedido_id: int
) -> PreferenceResponse:
    """Create a MercadoPago payment preference for an order.

    1. Verify order exists, ownership, and is PENDIENTE.
    2. Build items from order detalles.
    3. Call MP SDK to create preference.
    4. Save Pago record.
    5. Return preference_id + init_point.
    """
    pedido_repo = PedidoRepository(session)
    pedido = await pedido_repo.get_by_id(pedido_id)

    if pedido is None:
        raise NotFoundError("Pedido", pedido_id)

    if pedido.usuario_id != user_id:
        raise ForbiddenError("crear pago para este pedido")

    if pedido.estado_codigo != "PENDIENTE":
        raise ValidationError(
            f"Solo se puede pagar un pedido PENDIENTE (actual: {pedido.estado_codigo})",
            field="estado_codigo",
        )

    # Build MP items from detalles
    items = [
        {
            "title": d.nombre_snapshot,
            "quantity": d.cantidad,
            "unit_price": float(d.precio_snapshot),
            "currency_id": "ARS",
        }
        for d in pedido.detalles
    ]

    external_reference = f"pedido-{pedido_id}"
    idempotency_key = str(uuid.uuid4())

    # Call MP API
    mp_result = mp_client.create_preference(items, external_reference, idempotency_key)

    # Save Pago record
    pago_repo = PagoRepository(session)
    pago = Pago(
        pedido_id=pedido_id,
        monto=float(pedido.total),
        mp_status="pending",
        external_reference=external_reference,
        idempotency_key=idempotency_key,
    )
    await pago_repo.create(pago)

    return PreferenceResponse(
        preference_id=mp_result["id"],
        init_point=mp_result["init_point"],
    )


# ------------------------------------------------------------------
# Process webhook from MercadoPago
# ------------------------------------------------------------------


async def process_webhook(session: AsyncSession, payload: dict) -> None:
    """Process an incoming MercadoPago webhook notification.

    1. If topic != "payment", ignore.
    2. Get payment_id from payload.
    3. Call MP API to verify payment.
    4. Find pago by external_reference.
    5. Update pago status.
    6. If approved: advance order PENDIENTE → CONFIRMADO (triggers stock decrement).
    """
    # MP sends different webhook formats — handle both
    topic = payload.get("topic") or payload.get("type", "")

    if topic not in ("payment", "payment.created", "payment.updated"):
        logger.info("Webhook ignored: topic=%s", topic)
        return

    # Extract payment_id — MP sends it in different places
    payment_id = payload.get("data", {}).get("id") or payload.get("data_id")

    if not payment_id:
        logger.warning("Webhook missing payment_id: %s", payload)
        return

    payment_id = int(payment_id)

    # Verify payment with MP API
    try:
        mp_payment = mp_client.get_payment(payment_id)
    except Exception:
        logger.exception("Failed to get MP payment %s", payment_id)
        return  # Return 200 anyway — MP will retry

    mp_status = mp_payment.get("status", "unknown")
    external_reference = mp_payment.get("external_reference", "")

    # Find our pago record
    pago_repo = PagoRepository(session)
    pago = await pago_repo.find_by_external_ref(external_reference)

    if pago is None:
        logger.warning("No pago found for external_reference=%s", external_reference)
        return

    # Update pago
    await pago_repo.update_status(pago.id, mp_status, payment_id)  # type: ignore[arg-type]

    # If approved, advance order state
    if mp_status == "approved":
        try:
            # Use a system actor for webhook-triggered transitions
            await avanzar_estado(
                session,
                pago.pedido_id,
                "CONFIRMADO",
                actor_id=0,  # system
                actor_roles=["ADMIN"],  # webhook acts with admin privileges
                comentario=f"Pago aprobado por MercadoPago (payment_id: {payment_id})",
            )
        except Exception:
            logger.exception(
                "Failed to advance order %s after payment approval", pago.pedido_id
            )
            # Don't re-raise — we already updated the pago status

    await session.commit()


# ------------------------------------------------------------------
# Get payment status
# ------------------------------------------------------------------


async def get_payment_status(
    session: AsyncSession, pedido_id: int, user_id: int
) -> PagoStatusResponse:
    """Get the latest payment status for an order (with ownership check)."""
    # Verify order ownership
    pedido_repo = PedidoRepository(session)
    pedido = await pedido_repo.get_by_id(pedido_id)

    if pedido is None:
        raise NotFoundError("Pedido", pedido_id)

    if pedido.usuario_id != user_id:
        raise ForbiddenError("ver el pago de este pedido")

    # Find latest pago
    pago_repo = PagoRepository(session)
    pago = await pago_repo.find_by_pedido(pedido_id)

    if pago is None:
        raise NotFoundError("Pago", f"para pedido {pedido_id}")

    return PagoStatusResponse(
        mp_status=pago.mp_status,
        mp_payment_id=pago.mp_payment_id,
        pedido_id=pago.pedido_id,
        monto=float(pago.monto),
    )
