"""Unit of Work pattern — async context manager for atomic operations."""

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import async_session_factory


class UnitOfWork:
    """Async context manager that guarantees atomic transactions.

    Usage::

        async with UnitOfWork() as uow:
            # All operations here are atomic
            # Commit on success, rollback on exception
            await uow.session.execute(...)

    Services NEVER call session.commit() directly.
    """

    session: AsyncSession

    async def __aenter__(self) -> "UnitOfWork":
        self.session = async_session_factory()
        return self

    async def __aexit__(self, exc_type, exc_val, exc_tb) -> None:
        if exc_type:
            await self.session.rollback()
        else:
            await self.session.commit()
        await self.session.close()
