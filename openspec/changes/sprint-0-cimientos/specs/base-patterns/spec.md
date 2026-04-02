## ADDED Requirements

### Requirement: Generic BaseRepository[T]
The system SHALL provide a `BaseRepository[T]` generic class in `app/core/` (or a shared location) that provides `get_by_id`, `list_all` (with skip/limit), `count`, `create`, `update`, `soft_delete`, and `hard_delete` methods. All read methods SHALL exclude soft-deleted records (where `eliminado_en IS NOT NULL`) by default.

#### Scenario: Create and retrieve
- **WHEN** `create(entity)` is called within a UoW context
- **THEN** the entity SHALL be flushed (to get its ID) and refreshed without committing the transaction

#### Scenario: Soft delete by default
- **WHEN** `get_by_id(id)` is called for a soft-deleted record
- **THEN** the method SHALL return `None`

#### Scenario: List with pagination
- **WHEN** `list_all(skip=10, limit=5)` is called
- **THEN** it SHALL return at most 5 non-deleted records starting from offset 10

### Requirement: Unit of Work context manager
The system SHALL provide a `UnitOfWork` class in `app/core/uow.py` that acts as an async context manager. On entering, it SHALL create an `AsyncSession` and expose repository instances. On exiting without exception, it SHALL `commit()`. On exiting with exception, it SHALL `rollback()`. It SHALL always `close()` the session.

#### Scenario: Successful operation
- **WHEN** code executes `async with uow:` and completes without exception
- **THEN** `session.commit()` SHALL be called exactly once

#### Scenario: Failed operation with rollback
- **WHEN** code inside `async with uow:` raises an exception
- **THEN** `session.rollback()` SHALL be called and no data SHALL be persisted

#### Scenario: Services never commit directly
- **WHEN** any service module is inspected
- **THEN** it SHALL NOT contain any direct call to `session.commit()` or `session.rollback()`

### Requirement: Auth dependency stubs
The system SHALL provide `app/dependencies.py` with `get_current_user()` and `require_role(roles: list[str])` as FastAPI `Depends` functions. In Sprint 0, these SHALL be stubs (e.g., returning a hardcoded test user) with clear `# TODO: Sprint 1` markers. The function signatures SHALL match the final expected interface.

#### Scenario: Stub returns test user
- **WHEN** `get_current_user` is used as a dependency in Sprint 0
- **THEN** it SHALL return a dict/object representing a test user with id, email, and roles

#### Scenario: require_role accepts role list
- **WHEN** `require_role(["ADMIN", "STOCK"])` is called
- **THEN** it SHALL return a Depends-compatible callable (stub allows all in Sprint 0)
