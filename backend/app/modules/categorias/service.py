"""Categorias service — CRUD + tree building + anti-cycle validation."""

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ConflictError, NotFoundError, ValidationError
from app.modules.categorias.model import Categoria
from app.modules.categorias.repository import CategoriaRepository
from app.modules.categorias.schemas import (
    CategoriaCreate,
    CategoriaResponse,
    CategoriaUpdate,
)


def _build_tree(flat: list[Categoria]) -> list[CategoriaResponse]:
    """Build nested tree from flat list of categories."""
    nodes: dict[int, CategoriaResponse] = {}
    for cat in flat:
        nodes[cat.id] = CategoriaResponse(  # type: ignore[arg-type]
            id=cat.id,  # type: ignore[arg-type]
            nombre=cat.nombre,
            descripcion=cat.descripcion,
            imagen=cat.imagen,
            padre_id=cat.padre_id,
            children=[],
        )

    roots: list[CategoriaResponse] = []
    for cat in flat:
        node = nodes[cat.id]  # type: ignore[index]
        if cat.padre_id is not None and cat.padre_id in nodes:
            nodes[cat.padre_id].children.append(node)
        else:
            roots.append(node)

    return roots


async def _check_cycle(
    repo: CategoriaRepository, categoria_id: int, new_padre_id: int
) -> None:
    """Walk up the parent chain from new_padre_id to detect cycles."""
    if new_padre_id == categoria_id:
        raise ValidationError("A category cannot be its own parent", field="padre_id")

    visited: set[int] = {categoria_id}
    current_id: int | None = new_padre_id

    while current_id is not None:
        if current_id in visited:
            raise ValidationError(
                "Setting this parent would create a cycle", field="padre_id"
            )
        visited.add(current_id)
        parent = await repo.get_by_id(current_id)
        if parent is None:
            break
        current_id = parent.padre_id


async def create(session: AsyncSession, data: CategoriaCreate) -> CategoriaResponse:
    """Create a new category. Validate name unique per parent."""
    repo = CategoriaRepository(session)

    # Validate parent exists if provided
    if data.padre_id is not None:
        parent = await repo.get_by_id(data.padre_id)
        if parent is None:
            raise NotFoundError("Categoria padre", data.padre_id)

    # Validate name unique within same parent
    existing = await repo.find_by_name_and_parent(data.nombre, data.padre_id)
    if existing:
        raise ConflictError(
            f"Category '{data.nombre}' already exists under this parent"
        )

    categoria = Categoria(
        nombre=data.nombre,
        descripcion=data.descripcion,
        imagen=data.imagen,
        padre_id=data.padre_id,
    )
    categoria = await repo.create(categoria)
    return CategoriaResponse.model_validate(categoria)


async def get_by_id(session: AsyncSession, categoria_id: int) -> CategoriaResponse:
    """Get a single category by ID."""
    repo = CategoriaRepository(session)
    categoria = await repo.get_by_id(categoria_id)
    if categoria is None:
        raise NotFoundError("Categoria", categoria_id)
    return CategoriaResponse.model_validate(categoria)


async def get_tree(session: AsyncSession) -> list[CategoriaResponse]:
    """Get full category tree."""
    repo = CategoriaRepository(session)
    flat = await repo.get_tree()
    return _build_tree(flat)


async def update(
    session: AsyncSession, categoria_id: int, data: CategoriaUpdate
) -> CategoriaResponse:
    """Update a category. Validate anti-cycle if padre_id changes."""
    repo = CategoriaRepository(session)
    categoria = await repo.get_by_id(categoria_id)
    if categoria is None:
        raise NotFoundError("Categoria", categoria_id)

    update_data = data.model_dump(exclude_unset=True)

    # Anti-cycle check if padre_id is changing
    if "padre_id" in update_data and update_data["padre_id"] is not None:
        new_padre_id = update_data["padre_id"]
        # Validate parent exists
        parent = await repo.get_by_id(new_padre_id)
        if parent is None:
            raise NotFoundError("Categoria padre", new_padre_id)
        await _check_cycle(repo, categoria_id, new_padre_id)

    # Validate name unique per parent (use new padre_id if provided, else current)
    if "nombre" in update_data or "padre_id" in update_data:
        check_nombre = update_data.get("nombre", categoria.nombre)
        check_padre_id = update_data.get("padre_id", categoria.padre_id)
        existing = await repo.find_by_name_and_parent(
            check_nombre, check_padre_id, exclude_id=categoria_id
        )
        if existing:
            raise ConflictError(
                f"Category '{check_nombre}' already exists under this parent"
            )

    # Apply updates
    for key, value in update_data.items():
        setattr(categoria, key, value)

    categoria = await repo.update(categoria)
    return CategoriaResponse.model_validate(categoria)


async def delete(session: AsyncSession, categoria_id: int) -> None:
    """Soft delete a category."""
    repo = CategoriaRepository(session)
    categoria = await repo.get_by_id(categoria_id)
    if categoria is None:
        raise NotFoundError("Categoria", categoria_id)
    await repo.soft_delete(categoria)
