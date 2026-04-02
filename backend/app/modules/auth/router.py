"""Auth router — register, login, refresh, logout."""

from fastapi import APIRouter, Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.core.rate_limit import limiter
from app.dependencies import get_current_user
from app.modules.auth import service
from app.modules.auth.schemas import (
    LoginRequest,
    LoginResponse,
    RefreshRequest,
    RegisterRequest,
    TokenResponse,
)

router = APIRouter()


@router.post("/register", response_model=LoginResponse, status_code=201)
async def register(
    body: RegisterRequest,
    session: AsyncSession = Depends(get_session),
) -> LoginResponse:
    """Register a new user. Assigns CLIENT role automatically."""
    result = await service.register(
        session=session,
        nombre=body.nombre,
        apellido=body.apellido,
        email=body.email,
        password=body.password,
    )
    await session.commit()
    return result


@router.post("/login", response_model=LoginResponse)
@limiter.limit("5/15minutes")
async def login(
    request: Request,
    body: LoginRequest,
    session: AsyncSession = Depends(get_session),
) -> LoginResponse:
    """Authenticate and return JWT token pair."""
    result = await service.login(
        session=session,
        email=body.email,
        password=body.password,
    )
    await session.commit()
    return result


@router.post("/refresh", response_model=TokenResponse)
async def refresh_token(
    body: RefreshRequest,
    session: AsyncSession = Depends(get_session),
) -> TokenResponse:
    """Rotate refresh token and issue new pair."""
    result = await service.refresh(
        session=session,
        raw_refresh_token=body.refresh_token,
    )
    await session.commit()
    return result


@router.post("/logout")
async def logout(
    body: RefreshRequest,
    session: AsyncSession = Depends(get_session),
    _current_user: dict = Depends(get_current_user),
) -> dict:
    """Revoke refresh token."""
    await service.logout(
        session=session,
        raw_refresh_token=body.refresh_token,
    )
    await session.commit()
    return {"detail": "Logged out successfully"}
