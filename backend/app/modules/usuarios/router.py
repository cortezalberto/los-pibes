"""Usuarios router — profile management endpoints."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.dependencies import get_current_user
from app.modules.usuarios import service
from app.modules.usuarios.schemas import (
    CambioPasswordRequest,
    PerfilResponse,
    PerfilUpdate,
)

router = APIRouter()


@router.get("/me", response_model=PerfilResponse)
async def get_profile(
    session: AsyncSession = Depends(get_session),
    current_user: dict = Depends(get_current_user),
) -> PerfilResponse:
    """Get current user's profile."""
    return await service.get_profile(session, current_user["id"])


@router.patch("/me", response_model=PerfilResponse)
async def update_profile(
    body: PerfilUpdate,
    session: AsyncSession = Depends(get_session),
    current_user: dict = Depends(get_current_user),
) -> PerfilResponse:
    """Update current user's profile."""
    result = await service.update_profile(session, current_user["id"], body)
    await session.commit()
    return result


@router.patch("/me/password")
async def change_password(
    body: CambioPasswordRequest,
    session: AsyncSession = Depends(get_session),
    current_user: dict = Depends(get_current_user),
) -> dict:
    """Change current user's password."""
    await service.change_password(session, current_user["id"], body)
    await session.commit()
    return {"detail": "Password changed successfully"}
