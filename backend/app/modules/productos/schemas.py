"""Pydantic schemas for productos endpoints."""

from datetime import datetime

from pydantic import BaseModel, field_validator


# --- Request schemas ---


class IngredienteInput(BaseModel):
    """Single ingredient reference for product create/update."""

    ingrediente_id: int
    es_removible: bool = True


class ProductoCreate(BaseModel):
    """Request body to create a product."""

    nombre: str
    descripcion: str | None = None
    imagen: str | None = None
    precio_base: float
    stock_cantidad: int = 0
    disponible: bool = True
    categoria_ids: list[int] = []
    ingredientes: list[IngredienteInput] = []

    @field_validator("nombre")
    @classmethod
    def validate_nombre(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 2:
            raise ValueError("Must be at least 2 characters")
        if len(v) > 200:
            raise ValueError("Must be at most 200 characters")
        return v

    @field_validator("precio_base")
    @classmethod
    def validate_precio(cls, v: float) -> float:
        if v < 0:
            raise ValueError("Price must be >= 0")
        return v

    @field_validator("stock_cantidad")
    @classmethod
    def validate_stock(cls, v: int) -> int:
        if v < 0:
            raise ValueError("Stock must be >= 0")
        return v


class ProductoUpdate(BaseModel):
    """Request body to update a product (partial)."""

    nombre: str | None = None
    descripcion: str | None = None
    imagen: str | None = None
    precio_base: float | None = None
    stock_cantidad: int | None = None
    disponible: bool | None = None
    categoria_ids: list[int] | None = None
    ingredientes: list[IngredienteInput] | None = None

    @field_validator("nombre")
    @classmethod
    def validate_nombre(cls, v: str | None) -> str | None:
        if v is None:
            return v
        v = v.strip()
        if len(v) < 2:
            raise ValueError("Must be at least 2 characters")
        if len(v) > 200:
            raise ValueError("Must be at most 200 characters")
        return v

    @field_validator("precio_base")
    @classmethod
    def validate_precio(cls, v: float | None) -> float | None:
        if v is not None and v < 0:
            raise ValueError("Price must be >= 0")
        return v

    @field_validator("stock_cantidad")
    @classmethod
    def validate_stock(cls, v: int | None) -> int | None:
        if v is not None and v < 0:
            raise ValueError("Stock must be >= 0")
        return v


class StockUpdateRequest(BaseModel):
    """Request body for atomic stock adjustment."""

    cantidad: int


# --- Response schemas ---


class CategoriaSimple(BaseModel):
    """Minimal category info for product response nesting."""

    id: int
    nombre: str

    model_config = {"from_attributes": True}


class IngredienteDetail(BaseModel):
    """Ingredient info with removability for product response nesting."""

    id: int
    nombre: str
    es_alergeno: bool
    es_removible: bool


class ProductoResponse(BaseModel):
    """Full product response with nested M2M data."""

    id: int
    nombre: str
    descripcion: str | None = None
    imagen: str | None = None
    precio_base: float
    stock_cantidad: int
    disponible: bool
    categorias: list[CategoriaSimple] = []
    ingredientes: list[IngredienteDetail] = []
    creado_en: datetime
    actualizado_en: datetime

    model_config = {"from_attributes": True}


class PaginatedProductoResponse(BaseModel):
    """Paginated product list response."""

    items: list[ProductoResponse]
    total: int
    page: int
    size: int
    pages: int
