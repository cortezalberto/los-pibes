"""Pydantic schemas for pagos endpoints."""

from pydantic import BaseModel


# ---------------------------------------------------------------------------
# Request schemas
# ---------------------------------------------------------------------------


class PreferenceRequest(BaseModel):
    """Request to create a MercadoPago preference."""

    pedido_id: int


# ---------------------------------------------------------------------------
# Response schemas
# ---------------------------------------------------------------------------


class PreferenceResponse(BaseModel):
    """MercadoPago preference creation response."""

    preference_id: str
    init_point: str


class PagoStatusResponse(BaseModel):
    """Payment status response."""

    mp_status: str
    mp_payment_id: int | None = None
    pedido_id: int
    monto: float
