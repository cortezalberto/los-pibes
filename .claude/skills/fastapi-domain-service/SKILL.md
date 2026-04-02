---
name: fastapi-domain-service
description: >
  Enforces Clean Architecture for FastAPI backends: thin routers + domain services with base service inheritance.
  Trigger: When creating a new domain service, adding a backend endpoint, or extending a FastAPI REST API.
license: Apache-2.0
metadata:
  author: gentleman-programming
  version: "2.0"
---

## When to Use

- Creating a new domain service
- Adding a new router or endpoint
- Migrating a fat router that contains business logic
- Any backend feature that touches a FastAPI REST API

---

## Critical Patterns

### The Golden Rule: Routers Must Be THIN

A router does exactly three things and nothing else:

1. Declare FastAPI `Depends` (db, current user)
2. Check permissions/authorization
3. Delegate to the domain service and return the result

**NO business logic, NO queries, NO if/else on domain data in routers.**

### Base Class Decision

| Entity type | Extend |
|-------------|--------|
| Standard entity | `BaseCRUDService[Model, OutputSchema]` |
| Scoped entity (belongs to a parent) | `ScopedService[Model, OutputSchema]` |

---

## Service Creation Steps (mandatory order)

1. Create `services/domain/my_entity_service.py`
2. Extend `BaseCRUDService` or `ScopedService`
3. Override `_validate_create()`, `_validate_delete()`, `_after_delete()` as needed
4. Export in `services/domain/__init__.py`
5. Use in router — keep router thin

---

## Code Examples

### Complete Domain Service

```python
from __future__ import annotations
from typing import Any
from sqlalchemy import select, func
from sqlalchemy.orm import Session, selectinload

from app.models import MyEntity, ParentEntity
from app.schemas import MyEntityOutput
from app.services.base_service import BaseCRUDService
from app.exceptions import ValidationError, NotFoundError


class MyEntityService(BaseCRUDService[MyEntity, MyEntityOutput]):
    """
    Service for MyEntity management.

    Business rules:
    - Soft delete preserves audit trail
    - Validates parent entity exists before creation
    """

    def __init__(self, db: Session):
        super().__init__(
            db=db,
            model=MyEntity,
            output_schema=MyEntityOutput,
            entity_name="My Entity",
        )

    # =========================================================================
    # Query Methods
    # =========================================================================

    def list_with_relations(self, **filters) -> list[MyEntityOutput]:
        """List entities with eager-loaded relations to avoid N+1."""
        query = select(MyEntity).where(
            MyEntity.is_active.is_(True),   # ALWAYS use .is_(True), never == True
        )
        for key, value in filters.items():
            query = query.where(getattr(MyEntity, key) == value)

        entities = self._db.execute(
            query.options(selectinload(MyEntity.items))
        ).scalars().unique().all()
        return [self.to_output(e) for e in entities]

    # =========================================================================
    # Validation Hooks
    # =========================================================================

    def _validate_create(self, data: dict[str, Any]) -> None:
        """Validate before creation. Raise ValidationError on failure."""
        parent_id = data.get("parent_id")
        if parent_id:
            parent = self._db.scalar(
                select(ParentEntity).where(ParentEntity.id == parent_id)
            )
            if not parent:
                raise ValidationError("Invalid parent_id", field="parent_id")

    def _validate_delete(self, entity: MyEntity) -> None:
        """Block deletion if dependent active records exist."""
        from app.models import ChildEntity

        count = self._db.scalar(
            select(func.count())
            .select_from(ChildEntity)
            .where(
                ChildEntity.my_entity_id == entity.id,
                ChildEntity.is_active.is_(True),
            )
        )
        if count and count > 0:
            raise ValidationError(
                f"Entity has {count} active dependents. Remove them first.",
                field="id",
            )

    # =========================================================================
    # Lifecycle Hooks
    # =========================================================================

    def _after_delete(self, entity_info: dict[str, Any], user_id: int) -> None:
        """Post-deletion hook for side effects (events, cleanup, etc.)."""
        pass  # Override as needed
```

### Thin Router

```python
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.auth import get_current_user, require_role
from app.schemas import MyEntityOutput, MyEntityCreate, MyEntityUpdate
from app.services.domain import MyEntityService

router = APIRouter(prefix="/my-entities", tags=["my-entities"])


@router.get("/", response_model=list[MyEntityOutput])
async def list_entities(
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
) -> list[MyEntityOutput]:
    service = MyEntityService(db)
    return service.list_all()


@router.get("/{entity_id}", response_model=MyEntityOutput)
async def get_entity(
    entity_id: int,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
) -> MyEntityOutput:
    service = MyEntityService(db)
    return service.get_by_id(entity_id)


@router.post("/", response_model=MyEntityOutput, status_code=201)
async def create_entity(
    body: MyEntityCreate,
    db: Session = Depends(get_db),
    user: dict = Depends(require_role("admin")),
) -> MyEntityOutput:
    service = MyEntityService(db)
    return service.create(data=body.model_dump(), user_id=user["id"])


@router.patch("/{entity_id}", response_model=MyEntityOutput)
async def update_entity(
    entity_id: int,
    body: MyEntityUpdate,
    db: Session = Depends(get_db),
    user: dict = Depends(require_role("admin")),
) -> MyEntityOutput:
    service = MyEntityService(db)
    return service.update(
        entity_id=entity_id,
        data=body.model_dump(exclude_unset=True),
        user_id=user["id"],
    )


@router.delete("/{entity_id}", status_code=204)
async def delete_entity(
    entity_id: int,
    db: Session = Depends(get_db),
    user: dict = Depends(require_role("admin")),
) -> None:
    service = MyEntityService(db)
    service.delete(entity_id=entity_id, user_id=user["id"])
```

---

## Required Patterns Reference

### Centralized Exceptions

```python
from app.exceptions import NotFoundError, ForbiddenError, ValidationError

raise NotFoundError("Product", product_id)
raise ForbiddenError("access this resource")
raise ValidationError("name is required", field="name")
```

### with_for_update() for Race-Condition-Prone Operations

```python
locked = db.scalar(
    select(MyEntity)
    .where(MyEntity.id == entity_id)
    .with_for_update()
)
```

### SQLAlchemy Boolean — .is_(True), never == True

```python
# CORRECT
.where(Model.is_active.is_(True))
.where(Model.is_deleted.is_(False))

# WRONG
.where(Model.is_active == True)
```

### Eager Loading to Avoid N+1

```python
from sqlalchemy.orm import selectinload, joinedload

items = db.execute(
    select(Parent).options(
        selectinload(Parent.children).joinedload(Child.details)
    )
).scalars().unique().all()
```
