## ADDED Requirements

### Requirement: FastAPI application entrypoint
The system SHALL provide `app/main.py` with a FastAPI application instance that includes CORS middleware, rate limiting setup (slowapi), and router registration. Swagger UI SHALL be accessible at `/docs` and ReDoc at `/redoc`.

#### Scenario: Backend starts successfully
- **WHEN** `uvicorn app.main:app --reload` is executed
- **THEN** the server starts on port 8000 and `/docs` returns HTTP 200

#### Scenario: CORS configured for development
- **WHEN** the frontend at `http://localhost:5173` makes a preflight request
- **THEN** the backend SHALL respond with appropriate CORS headers allowing the origin

### Requirement: Configuration via pydantic-settings
The system SHALL provide `app/core/config.py` using `pydantic-settings.BaseSettings` to load all configuration from environment variables with type validation.

#### Scenario: Missing required variable
- **WHEN** `SECRET_KEY` is not set in the environment
- **THEN** the application SHALL fail to start with a validation error

#### Scenario: Type coercion
- **WHEN** `ACCESS_TOKEN_EXPIRE_MINUTES=30` is set as string in `.env`
- **THEN** pydantic-settings SHALL parse it as `int` automatically

### Requirement: Feature-first module structure
The system SHALL organize backend code under `app/modules/` with one directory per domain (auth, usuarios, categorias, productos, pedidos, pagos, admin). Each module SHALL contain `model.py`, `schemas.py`, `repository.py`, `service.py`, `router.py`. In Sprint 0, only empty module directories with `__init__.py` are created.

#### Scenario: Module directories exist
- **WHEN** the project is scaffolded
- **THEN** `app/modules/auth/`, `app/modules/usuarios/`, `app/modules/categorias/`, `app/modules/productos/`, `app/modules/pedidos/`, `app/modules/pagos/`, and `app/modules/admin/` SHALL exist with `__init__.py` files
