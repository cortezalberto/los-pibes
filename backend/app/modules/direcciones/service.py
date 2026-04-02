"""Direcciones service — CRUD with ownership enforcement and atomic default."""

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import NotFoundError
from app.modules.direcciones.model import DireccionEntrega
from app.modules.direcciones.repository import DireccionRepository
from app.modules.direcciones.schemas import (
    DireccionCreate,
    DireccionResponse,
    DireccionUpdate,
)


async def list_by_user(
    session: AsyncSession, usuario_id: int
) -> list[DireccionResponse]:
    """List all active addresses for the authenticated user."""
    repo = DireccionRepository(session)
    direcciones = await repo.list_by_user(usuario_id)
    return [DireccionResponse.model_validate(d) for d in direcciones]


async def get_by_id(
    session: AsyncSession, direccion_id: int, usuario_id: int
) -> DireccionResponse:
    """Get a single address by ID with ownership check."""
    repo = DireccionRepository(session)
    direccion = await repo.get_by_id_and_user(direccion_id, usuario_id)
    if direccion is None:
        raise NotFoundError("DireccionEntrega", direccion_id)
    return DireccionResponse.model_validate(direccion)


async def create(
    session: AsyncSession, data: DireccionCreate, usuario_id: int
) -> DireccionResponse:
    """Create a new address. If es_predeterminada, unset others first."""
    repo = DireccionRepository(session)

    if data.es_predeterminada:
        await repo.unset_default(usuario_id)

    direccion = DireccionEntrega(
        usuario_id=usuario_id,
        alias=data.alias,
        calle=data.calle,
        numero=data.numero,
        piso=data.piso,
        departamento=data.departamento,
        ciudad=data.ciudad,
        codigo_postal=data.codigo_postal,
        referencia=data.referencia,
        es_predeterminada=data.es_predeterminada,
    )
    direccion = await repo.create(direccion)
    return DireccionResponse.model_validate(direccion)


async def update(
    session: AsyncSession,
    direccion_id: int,
    data: DireccionUpdate,
    usuario_id: int,
) -> DireccionResponse:
    """Update an address with ownership check. Handle default swap."""
    repo = DireccionRepository(session)
    direccion = await repo.get_by_id_and_user(direccion_id, usuario_id)
    if direccion is None:
        raise NotFoundError("DireccionEntrega", direccion_id)

    update_data = data.model_dump(exclude_unset=True)

    # If setting as default, unset others first
    if update_data.get("es_predeterminada") is True:
        await repo.unset_default(usuario_id)

    for key, value in update_data.items():
        setattr(direccion, key, value)

    direccion = await repo.update(direccion)
    return DireccionResponse.model_validate(direccion)


async def delete(
    session: AsyncSession, direccion_id: int, usuario_id: int
) -> None:
    """Soft delete an address with ownership check."""
    repo = DireccionRepository(session)
    direccion = await repo.get_by_id_and_user(direccion_id, usuario_id)
    if direccion is None:
        raise NotFoundError("DireccionEntrega", direccion_id)
    await repo.soft_delete(direccion)


async def set_default(
    session: AsyncSession, direccion_id: int, usuario_id: int
) -> DireccionResponse:
    """Set an address as default (atomic swap)."""
    repo = DireccionRepository(session)

    # Verify ownership first
    direccion = await repo.get_by_id_and_user(direccion_id, usuario_id)
    if direccion is None:
        raise NotFoundError("DireccionEntrega", direccion_id)

    await repo.set_default(direccion_id, usuario_id)

    # Refresh to get updated state
    await session.refresh(direccion)
    return DireccionResponse.model_validate(direccion)
