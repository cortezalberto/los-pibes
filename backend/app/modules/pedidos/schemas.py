"""Pydantic schemas for pedidos endpoints."""

from datetime import datetime

from pydantic import BaseModel, field_validator


# ---------------------------------------------------------------------------
# Request schemas
# ---------------------------------------------------------------------------


class CartItemInput(BaseModel):
    """Single cart item for order creation."""

    producto_id: int
    cantidad: int
    exclusiones: list[int] | None = None

    @field_validator("cantidad")
    @classmethod
    def validate_cantidad(cls, v: int) -> int:
        if v < 1:
            raise ValueError("Quantity must be >= 1")
        return v


class CrearPedidoRequest(BaseModel):
    """Request body to create a new order."""

    direccion_id: int
    forma_pago_codigo: str
    notas: str | None = None
    items: list[CartItemInput]

    @field_validator("items")
    @classmethod
    def validate_items(cls, v: list[CartItemInput]) -> list[CartItemInput]:
        if len(v) < 1:
            raise ValueError("Order must have at least one item")
        return v

    @field_validator("forma_pago_codigo")
    @classmethod
    def validate_forma_pago(cls, v: str) -> str:
        v = v.strip().upper()
        if not v:
            raise ValueError("Payment method is required")
        return v


class ValidateCartItem(BaseModel):
    """Single item for pre-checkout cart validation."""

    producto_id: int
    cantidad: int
    precio_esperado: float


class ValidateCartRequest(BaseModel):
    """Request body for cart validation before checkout."""

    items: list[ValidateCartItem]

    @field_validator("items")
    @classmethod
    def validate_items(cls, v: list[ValidateCartItem]) -> list[ValidateCartItem]:
        if len(v) < 1:
            raise ValueError("Cart must have at least one item")
        return v


# ---------------------------------------------------------------------------
# Response schemas
# ---------------------------------------------------------------------------


class DetallePedidoResponse(BaseModel):
    """Order line item response."""

    id: int
    producto_id: int
    nombre_snapshot: str
    precio_snapshot: float
    cantidad: int
    subtotal: float
    personalizacion: dict | None = None

    model_config = {"from_attributes": True}


class HistorialResponse(BaseModel):
    """Order state history entry response."""

    id: int
    estado_codigo: str
    usuario_id: int
    comentario: str | None = None
    creado_en: datetime

    model_config = {"from_attributes": True}


class PedidoResponse(BaseModel):
    """Full order detail response with line items and history."""

    id: int
    usuario_id: int
    estado_codigo: str
    forma_pago_codigo: str
    direccion_id: int | None = None
    costo_envio: float
    total: float
    direccion_snapshot: dict | None = None
    notas: str | None = None
    creado_en: datetime
    actualizado_en: datetime
    detalles: list[DetallePedidoResponse] = []
    historial: list[HistorialResponse] = []

    model_config = {"from_attributes": True}


class PedidoListItem(BaseModel):
    """Minimal order info for paginated list."""

    id: int
    estado_codigo: str
    forma_pago_codigo: str
    total: float
    creado_en: datetime
    item_count: int

    model_config = {"from_attributes": True}


class PaginatedPedidoResponse(BaseModel):
    """Paginated order list response."""

    items: list[PedidoListItem]
    total: int
    page: int
    size: int
    pages: int


# ---------------------------------------------------------------------------
# FSM schemas (Sprint 6)
# ---------------------------------------------------------------------------


class AvanzarEstadoRequest(BaseModel):
    """Request to advance order state."""

    estado_destino: str
    comentario: str | None = None

    @field_validator("estado_destino")
    @classmethod
    def validate_estado(cls, v: str) -> str:
        v = v.strip().upper()
        if not v:
            raise ValueError("Target state is required")
        return v


class CancelarPedidoRequest(BaseModel):
    """Request to cancel an order."""

    comentario: str | None = None


class AdminPedidoListItem(BaseModel):
    """Order info for admin list — includes usuario_id."""

    id: int
    usuario_id: int
    estado_codigo: str
    forma_pago_codigo: str
    total: float
    creado_en: datetime
    item_count: int

    model_config = {"from_attributes": True}


class PaginatedAdminPedidoResponse(BaseModel):
    """Paginated admin order list response."""

    items: list[AdminPedidoListItem]
    total: int
    page: int
    size: int
    pages: int


class ValidateCartItemResult(BaseModel):
    """Result for a single cart item validation."""

    producto_id: int
    nombre: str
    stock_disponible: int
    precio_actual: float
    precio_esperado: float
    stock_suficiente: bool
    precio_cambiado: bool


class ValidateCartResponse(BaseModel):
    """Cart validation response."""

    valid: bool
    items: list[ValidateCartItemResult]
