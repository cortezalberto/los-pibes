"""Repository layer for auth entities."""

from datetime import datetime, timezone

from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.modules.auth.model import RefreshToken, Usuario, UsuarioRol


class UsuarioRepository:
    """Repository for Usuario queries."""

    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def find_by_email(self, email: str) -> Usuario | None:
        """Find active user by email with roles eagerly loaded."""
        query = (
            select(Usuario)
            .where(Usuario.email == email, Usuario.eliminado_en.is_(None))
            .options(selectinload(Usuario.roles))
        )
        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    async def find_by_id(self, user_id: int) -> Usuario | None:
        """Find active user by ID with roles eagerly loaded."""
        query = (
            select(Usuario)
            .where(Usuario.id == user_id, Usuario.eliminado_en.is_(None))
            .options(selectinload(Usuario.roles))
        )
        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    async def create_with_role(
        self, usuario: Usuario, rol_codigo: str = "CLIENT"
    ) -> Usuario:
        """Create user and assign a role."""
        self.session.add(usuario)
        await self.session.flush()
        await self.session.refresh(usuario)

        usuario_rol = UsuarioRol(usuario_id=usuario.id, rol_codigo=rol_codigo)
        self.session.add(usuario_rol)
        await self.session.flush()

        # Reload with roles
        return await self.find_by_id(usuario.id)  # type: ignore[return-value]


class RefreshTokenRepository:
    """Repository for RefreshToken operations."""

    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def create(self, token: RefreshToken) -> RefreshToken:
        """Store a new refresh token hash."""
        self.session.add(token)
        await self.session.flush()
        await self.session.refresh(token)
        return token

    async def find_by_hash(self, token_hash: str) -> RefreshToken | None:
        """Find a refresh token by its SHA-256 hash."""
        query = select(RefreshToken).where(RefreshToken.token_hash == token_hash)
        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    async def revoke(self, token: RefreshToken) -> None:
        """Revoke a single refresh token."""
        token.revoked_at = datetime.utcnow()
        await self.session.flush()

    async def revoke_all_for_user(self, usuario_id: int) -> None:
        """Revoke ALL active refresh tokens for a user (replay attack response)."""
        await self.session.execute(
            update(RefreshToken)
            .where(
                RefreshToken.usuario_id == usuario_id,
                RefreshToken.revoked_at.is_(None),
            )
            .values(revoked_at=datetime.utcnow())
        )
        await self.session.flush()
