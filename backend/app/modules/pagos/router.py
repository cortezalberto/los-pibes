"""Pagos router — MercadoPago preference, webhook, and status endpoints."""

import logging

from fastapi import APIRouter, Depends, Request
from fastapi.responses import JSONResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.dependencies import get_current_user
from app.modules.pagos import service
from app.modules.pagos.schemas import (
    PagoStatusResponse,
    PreferenceRequest,
    PreferenceResponse,
)

logger = logging.getLogger("foodstore.pagos")

router = APIRouter()


# ------------------------------------------------------------------
# Create MP preference (authenticated — CLIENT)
# ------------------------------------------------------------------


@router.post("/preference", response_model=PreferenceResponse)
async def create_preference(
    body: PreferenceRequest,
    session: AsyncSession = Depends(get_session),
    current_user: dict = Depends(get_current_user),
) -> PreferenceResponse:
    """Create a MercadoPago payment preference for an order."""
    result = await service.create_preference(session, current_user["id"], body.pedido_id)
    await session.commit()
    return result


# ------------------------------------------------------------------
# Webhook (PUBLIC — MercadoPago calls this, no auth)
# ------------------------------------------------------------------


@router.post("/webhook")
async def mp_webhook(
    request: Request,
    session: AsyncSession = Depends(get_session),
) -> JSONResponse:
    """Receive MercadoPago webhook notifications.

    Always returns 200 — MP expects it and will retry on non-200.
    """
    try:
        payload = await request.json()
    except Exception:
        # MP sometimes sends form-encoded or empty bodies
        payload = dict(request.query_params)

    logger.info("MP webhook received: %s", payload)

    try:
        await service.process_webhook(session, payload)
    except Exception:
        logger.exception("Error processing MP webhook")
        # Still return 200 — don't make MP retry for our errors

    return JSONResponse(status_code=200, content={"status": "ok"})


# ------------------------------------------------------------------
# Payment status (authenticated)
# ------------------------------------------------------------------


@router.get("/{pedido_id}/status", response_model=PagoStatusResponse)
async def get_payment_status(
    pedido_id: int,
    session: AsyncSession = Depends(get_session),
    current_user: dict = Depends(get_current_user),
) -> PagoStatusResponse:
    """Get the latest payment status for an order."""
    return await service.get_payment_status(session, pedido_id, current_user["id"])
