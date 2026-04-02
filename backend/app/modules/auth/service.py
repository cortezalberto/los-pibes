"""Auth service — register, login, refresh, logout."""

from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.security import (
    create_access_token,
    create_refresh_token,
    hash_password,
    hash_token,
    verify_password,
)
from app.modules.auth.model import RefreshToken, Usuario
from app.modules.auth.repository import RefreshTokenRepository, UsuarioRepository
from app.modules.auth.schemas import LoginResponse, TokenResponse, UsuarioResponse


def _build_user_response(usuario: Usuario) -> UsuarioResponse:
    """Build UsuarioResponse from Usuario model with roles."""
    roles = [ur.rol_codigo for ur in usuario.roles]
    return UsuarioResponse(
        id=usuario.id,  # type: ignore[arg-type]
        nombre=usuario.nombre,
        apellido=usuario.apellido,
        email=usuario.email,
        roles=roles,
    )


def _generate_tokens(usuario: Usuario) -> tuple[str, str]:
    """Generate access + refresh token pair."""
    roles = [ur.rol_codigo for ur in usuario.roles]
    access_token = create_access_token(
        data={
            "sub": str(usuario.id),
            "email": usuario.email,
            "roles": roles,
        }
    )
    refresh_token = create_refresh_token()
    return access_token, refresh_token


async def _store_refresh_token(
    repo: RefreshTokenRepository, raw_token: str, usuario_id: int
) -> None:
    """Hash and store a refresh token in DB."""
    token_record = RefreshToken(
        token_hash=hash_token(raw_token),
        usuario_id=usuario_id,
        expires_at=datetime.utcnow()
        + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
    )
    await repo.create(token_record)


async def register(session: AsyncSession, nombre: str, apellido: str, email: str, password: str) -> LoginResponse:
    """Register a new user with CLIENT role."""
    user_repo = UsuarioRepository(session)
    token_repo = RefreshTokenRepository(session)

    # Check email uniqueness
    existing = await user_repo.find_by_email(email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered",
        )

    # Create user
    usuario = Usuario(
        nombre=nombre,
        apellido=apellido,
        email=email,
        password_hash=hash_password(password),
    )
    usuario = await user_repo.create_with_role(usuario, "CLIENT")

    # Generate and store tokens
    access_token, refresh_token = _generate_tokens(usuario)
    await _store_refresh_token(token_repo, refresh_token, usuario.id)  # type: ignore[arg-type]

    return LoginResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        usuario=_build_user_response(usuario),
    )


async def login(session: AsyncSession, email: str, password: str) -> LoginResponse:
    """Authenticate user and return tokens. Ambiguous error on failure (RN-AU08)."""
    user_repo = UsuarioRepository(session)
    token_repo = RefreshTokenRepository(session)

    _credentials_error = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid credentials",
    )

    usuario = await user_repo.find_by_email(email)
    if not usuario:
        raise _credentials_error

    if not usuario.activo:
        raise _credentials_error

    if not verify_password(password, usuario.password_hash):
        raise _credentials_error

    # Generate and store tokens
    access_token, refresh_token = _generate_tokens(usuario)
    await _store_refresh_token(token_repo, refresh_token, usuario.id)  # type: ignore[arg-type]

    return LoginResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        usuario=_build_user_response(usuario),
    )


async def refresh(session: AsyncSession, raw_refresh_token: str) -> TokenResponse:
    """Rotate refresh token. Detect replay attacks (RN-AU04, RN-AU05)."""
    token_repo = RefreshTokenRepository(session)
    user_repo = UsuarioRepository(session)

    token_hash = hash_token(raw_refresh_token)
    stored = await token_repo.find_by_hash(token_hash)

    if not stored:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token",
        )

    # Replay attack detection: token already revoked
    if stored.revoked_at is not None:
        # NUCLEAR: revoke ALL tokens for this user
        await token_repo.revoke_all_for_user(stored.usuario_id)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token reuse detected",
        )

    # Check expiration
    if stored.expires_at < datetime.utcnow():
        await token_repo.revoke(stored)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token expired",
        )

    # Revoke old token
    await token_repo.revoke(stored)

    # Get user for new token generation
    usuario = await user_repo.find_by_id(stored.usuario_id)
    if not usuario or not usuario.activo:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or inactive",
        )

    # Generate new pair
    access_token, new_refresh_token = _generate_tokens(usuario)
    await _store_refresh_token(token_repo, new_refresh_token, usuario.id)  # type: ignore[arg-type]

    return TokenResponse(
        access_token=access_token,
        refresh_token=new_refresh_token,
    )


async def logout(session: AsyncSession, raw_refresh_token: str) -> None:
    """Revoke refresh token on logout."""
    token_repo = RefreshTokenRepository(session)
    token_hash = hash_token(raw_refresh_token)
    stored = await token_repo.find_by_hash(token_hash)

    if stored and stored.revoked_at is None:
        await token_repo.revoke(stored)
