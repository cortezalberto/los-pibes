"""Usuarios service — profile management and password change."""

from datetime import datetime

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import NotFoundError, ValidationError
from app.core.security import hash_password, verify_password
from app.modules.auth.repository import RefreshTokenRepository, UsuarioRepository
from app.modules.usuarios.schemas import (
    CambioPasswordRequest,
    PerfilResponse,
    PerfilUpdate,
)


async def get_profile(session: AsyncSession, user_id: int) -> PerfilResponse:
    """Get user profile by ID."""
    repo = UsuarioRepository(session)
    usuario = await repo.find_by_id(user_id)
    if usuario is None:
        raise NotFoundError("Usuario", user_id)

    roles = [ur.rol_codigo for ur in usuario.roles]
    return PerfilResponse(
        id=usuario.id,  # type: ignore[arg-type]
        nombre=usuario.nombre,
        apellido=usuario.apellido,
        email=usuario.email,
        telefono=usuario.telefono,
        roles=roles,
    )


async def update_profile(
    session: AsyncSession, user_id: int, data: PerfilUpdate
) -> PerfilResponse:
    """Update user profile fields."""
    repo = UsuarioRepository(session)
    usuario = await repo.find_by_id(user_id)
    if usuario is None:
        raise NotFoundError("Usuario", user_id)

    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(usuario, key, value)

    usuario.actualizado_en = datetime.utcnow()
    session.add(usuario)
    await session.flush()
    await session.refresh(usuario)

    # Reload with roles
    usuario = await repo.find_by_id(user_id)
    roles = [ur.rol_codigo for ur in usuario.roles]  # type: ignore[union-attr]
    return PerfilResponse(
        id=usuario.id,  # type: ignore[union-attr, arg-type]
        nombre=usuario.nombre,  # type: ignore[union-attr]
        apellido=usuario.apellido,  # type: ignore[union-attr]
        email=usuario.email,  # type: ignore[union-attr]
        telefono=usuario.telefono,  # type: ignore[union-attr]
        roles=roles,
    )


async def change_password(
    session: AsyncSession, user_id: int, data: CambioPasswordRequest
) -> None:
    """Change user password. Verify current password, hash new, revoke all tokens."""
    repo = UsuarioRepository(session)
    token_repo = RefreshTokenRepository(session)

    usuario = await repo.find_by_id(user_id)
    if usuario is None:
        raise NotFoundError("Usuario", user_id)

    # Verify current password
    if not verify_password(data.current_password, usuario.password_hash):
        raise ValidationError("Current password is incorrect", field="current_password")

    # Hash and set new password
    usuario.password_hash = hash_password(data.new_password)
    usuario.actualizado_en = datetime.utcnow()
    session.add(usuario)
    await session.flush()

    # Revoke all refresh tokens (force re-login on all devices)
    await token_repo.revoke_all_for_user(user_id)
