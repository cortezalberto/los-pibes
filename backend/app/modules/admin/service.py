"""Admin service — users management, metrics, system configuration."""

import math
from datetime import datetime

from fastapi import HTTPException, status
from sqlalchemy import delete, func, select, update
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.modules.admin.model import Configuracion
from app.modules.admin.schemas import (
    AdminUsuarioResponse,
    ConfigResponse,
    MetricsResponse,
    PaginatedAdminUsuarioResponse,
)
from app.modules.auth.model import RefreshToken, Rol, Usuario, UsuarioRol
from app.modules.pedidos.model import DetallePedido, Pedido
from app.modules.productos.model import Producto


# ---------------------------------------------------------------------------
# Users
# ---------------------------------------------------------------------------


async def list_users(
    session: AsyncSession, page: int = 1, size: int = 20
) -> PaginatedAdminUsuarioResponse:
    """List all users with their roles (paginated)."""
    # Count total
    count_query = select(func.count()).select_from(Usuario).where(
        Usuario.eliminado_en.is_(None)  # type: ignore[union-attr]
    )
    total = (await session.execute(count_query)).scalar_one()
    pages = max(1, math.ceil(total / size))

    # Fetch page
    offset = (page - 1) * size
    query = (
        select(Usuario)
        .where(Usuario.eliminado_en.is_(None))  # type: ignore[union-attr]
        .options(selectinload(Usuario.roles))  # type: ignore[arg-type]
        .order_by(Usuario.id)
        .offset(offset)
        .limit(size)
    )
    result = await session.execute(query)
    users = result.scalars().all()

    items = [
        AdminUsuarioResponse(
            id=u.id,  # type: ignore[arg-type]
            nombre=u.nombre,
            apellido=u.apellido,
            email=u.email,
            telefono=u.telefono,
            activo=u.activo,
            creado_en=u.creado_en,
            roles=[ur.rol_codigo for ur in u.roles],
        )
        for u in users
    ]

    return PaginatedAdminUsuarioResponse(
        items=items, total=total, page=page, size=size, pages=pages
    )


async def toggle_active(session: AsyncSession, user_id: int) -> AdminUsuarioResponse:
    """Toggle user active status. If deactivating, revoke all refresh tokens."""
    query = (
        select(Usuario)
        .where(Usuario.id == user_id, Usuario.eliminado_en.is_(None))  # type: ignore[union-attr]
        .options(selectinload(Usuario.roles))  # type: ignore[arg-type]
    )
    result = await session.execute(query)
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado",
        )

    user.activo = not user.activo
    user.actualizado_en = datetime.utcnow()

    # If deactivating, revoke all refresh tokens
    if not user.activo:
        await session.execute(
            update(RefreshToken)
            .where(
                RefreshToken.usuario_id == user_id,
                RefreshToken.revoked_at.is_(None),  # type: ignore[union-attr]
            )
            .values(revoked_at=datetime.utcnow())
        )

    await session.flush()

    return AdminUsuarioResponse(
        id=user.id,  # type: ignore[arg-type]
        nombre=user.nombre,
        apellido=user.apellido,
        email=user.email,
        telefono=user.telefono,
        activo=user.activo,
        creado_en=user.creado_en,
        roles=[ur.rol_codigo for ur in user.roles],
    )


async def update_roles(
    session: AsyncSession, user_id: int, roles: list[str]
) -> AdminUsuarioResponse:
    """Update user roles. Protect last ADMIN from losing ADMIN role."""
    # Find user
    query = (
        select(Usuario)
        .where(Usuario.id == user_id, Usuario.eliminado_en.is_(None))  # type: ignore[union-attr]
        .options(selectinload(Usuario.roles))  # type: ignore[arg-type]
    )
    result = await session.execute(query)
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado",
        )

    # Validate all roles exist
    existing_roles = (await session.execute(select(Rol.codigo))).scalars().all()
    invalid = [r for r in roles if r not in existing_roles]
    if invalid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Roles inválidos: {', '.join(invalid)}",
        )

    # Protect last ADMIN
    current_roles = [ur.rol_codigo for ur in user.roles]
    if "ADMIN" in current_roles and "ADMIN" not in roles:
        # Count total admins
        admin_count_query = select(func.count()).select_from(UsuarioRol).where(
            UsuarioRol.rol_codigo == "ADMIN"
        )
        admin_count = (await session.execute(admin_count_query)).scalar_one()
        if admin_count <= 1:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No se puede quitar ADMIN al último administrador",
            )

    # Delete old roles
    await session.execute(
        delete(UsuarioRol).where(UsuarioRol.usuario_id == user_id)
    )

    # Insert new roles
    for rol_codigo in roles:
        session.add(UsuarioRol(usuario_id=user_id, rol_codigo=rol_codigo))

    await session.flush()

    # Expire cached relationships and reload user with new roles
    session.expire(user)
    result = await session.execute(
        select(Usuario)
        .where(Usuario.id == user_id)
        .options(selectinload(Usuario.roles))  # type: ignore[arg-type]
    )
    user = result.scalar_one()

    return AdminUsuarioResponse(
        id=user.id,  # type: ignore[arg-type]
        nombre=user.nombre,
        apellido=user.apellido,
        email=user.email,
        telefono=user.telefono,
        activo=user.activo,
        creado_en=user.creado_en,
        roles=[ur.rol_codigo for ur in user.roles],
    )


# ---------------------------------------------------------------------------
# Metrics
# ---------------------------------------------------------------------------


async def get_metrics(session: AsyncSession) -> MetricsResponse:
    """Compute dashboard KPIs."""
    # Total ventas (non-cancelled orders)
    ventas_estados = ("CONFIRMADO", "EN_PREP", "EN_CAMINO", "ENTREGADO")
    total_ventas_query = select(func.coalesce(func.sum(Pedido.total), 0)).where(
        Pedido.estado_codigo.in_(ventas_estados)  # type: ignore[union-attr]
    )
    total_ventas = float((await session.execute(total_ventas_query)).scalar_one())

    # Total pedidos
    total_pedidos_query = select(func.count()).select_from(Pedido)
    total_pedidos = (await session.execute(total_pedidos_query)).scalar_one()

    # Pedidos por estado
    estado_query = select(
        Pedido.estado_codigo, func.count()
    ).group_by(Pedido.estado_codigo)
    estado_result = await session.execute(estado_query)
    pedidos_por_estado = {row[0]: row[1] for row in estado_result.all()}

    # Total usuarios activos
    total_usuarios_query = (
        select(func.count())
        .select_from(Usuario)
        .where(
            Usuario.activo == True,  # noqa: E712
            Usuario.eliminado_en.is_(None),  # type: ignore[union-attr]
        )
    )
    total_usuarios = (await session.execute(total_usuarios_query)).scalar_one()

    # Top 5 productos (join detalle_pedido → pedido, non-cancelled)
    top_query = (
        select(
            DetallePedido.producto_id,
            Producto.nombre,
            func.sum(DetallePedido.cantidad).label("total_vendido"),
        )
        .join(Pedido, DetallePedido.pedido_id == Pedido.id)
        .join(Producto, DetallePedido.producto_id == Producto.id)
        .where(Pedido.estado_codigo != "CANCELADO")
        .group_by(DetallePedido.producto_id, Producto.nombre)
        .order_by(func.sum(DetallePedido.cantidad).desc())
        .limit(5)
    )
    top_result = await session.execute(top_query)
    top_productos = [
        {
            "producto_id": row[0],
            "nombre": row[1],
            "total_vendido": int(row[2]),
        }
        for row in top_result.all()
    ]

    return MetricsResponse(
        total_ventas=total_ventas,
        total_pedidos=total_pedidos,
        pedidos_por_estado=pedidos_por_estado,
        total_usuarios=total_usuarios,
        top_productos=top_productos,
    )


# ---------------------------------------------------------------------------
# Config
# ---------------------------------------------------------------------------


async def list_config(session: AsyncSession) -> list[ConfigResponse]:
    """List all system configuration entries."""
    result = await session.execute(
        select(Configuracion).order_by(Configuracion.clave)
    )
    configs = result.scalars().all()
    return [ConfigResponse.model_validate(c) for c in configs]


async def update_config(
    session: AsyncSession, config_id: int, valor: str
) -> ConfigResponse:
    """Update a system configuration value."""
    result = await session.execute(
        select(Configuracion).where(Configuracion.id == config_id)
    )
    config = result.scalar_one_or_none()

    if not config:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Configuración no encontrada",
        )

    config.valor = valor
    config.actualizado_en = datetime.utcnow()
    await session.flush()

    return ConfigResponse.model_validate(config)
