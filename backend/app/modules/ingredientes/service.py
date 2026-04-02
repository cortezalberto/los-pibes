"""Ingredientes service — CRUD with name uniqueness validation."""

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ConflictError, NotFoundError
from app.modules.ingredientes.model import Ingrediente
from app.modules.ingredientes.repository import IngredienteRepository
from app.modules.ingredientes.schemas import (
    IngredienteCreate,
    IngredienteResponse,
    IngredienteUpdate,
)


async def create(
    session: AsyncSession, data: IngredienteCreate
) -> IngredienteResponse:
    """Create a new ingredient. Validate name uniqueness."""
    repo = IngredienteRepository(session)

    existing = await repo.find_by_name(data.nombre)
    if existing:
        raise ConflictError(f"Ingredient '{data.nombre}' already exists")

    ingrediente = Ingrediente(
        nombre=data.nombre,
        descripcion=data.descripcion,
        es_alergeno=data.es_alergeno,
    )
    ingrediente = await repo.create(ingrediente)
    return IngredienteResponse.model_validate(ingrediente)


async def get_by_id(
    session: AsyncSession, ingrediente_id: int
) -> IngredienteResponse:
    """Get a single ingredient by ID."""
    repo = IngredienteRepository(session)
    ingrediente = await repo.get_by_id(ingrediente_id)
    if ingrediente is None:
        raise NotFoundError("Ingrediente", ingrediente_id)
    return IngredienteResponse.model_validate(ingrediente)


async def list_all(
    session: AsyncSession, es_alergeno: bool | None = None
) -> list[IngredienteResponse]:
    """List all ingredients with optional allergen filter."""
    repo = IngredienteRepository(session)
    items = await repo.list_all(es_alergeno=es_alergeno)
    return [IngredienteResponse.model_validate(i) for i in items]


async def update(
    session: AsyncSession, ingrediente_id: int, data: IngredienteUpdate
) -> IngredienteResponse:
    """Update an ingredient. Validate name uniqueness if changing."""
    repo = IngredienteRepository(session)
    ingrediente = await repo.get_by_id(ingrediente_id)
    if ingrediente is None:
        raise NotFoundError("Ingrediente", ingrediente_id)

    update_data = data.model_dump(exclude_unset=True)

    # Validate name uniqueness if changing
    if "nombre" in update_data:
        existing = await repo.find_by_name(
            update_data["nombre"], exclude_id=ingrediente_id
        )
        if existing:
            raise ConflictError(
                f"Ingredient '{update_data['nombre']}' already exists"
            )

    for key, value in update_data.items():
        setattr(ingrediente, key, value)

    ingrediente = await repo.update(ingrediente)
    return IngredienteResponse.model_validate(ingrediente)


async def delete(session: AsyncSession, ingrediente_id: int) -> None:
    """Soft delete an ingredient."""
    repo = IngredienteRepository(session)
    ingrediente = await repo.get_by_id(ingrediente_id)
    if ingrediente is None:
        raise NotFoundError("Ingrediente", ingrediente_id)
    await repo.soft_delete(ingrediente)
