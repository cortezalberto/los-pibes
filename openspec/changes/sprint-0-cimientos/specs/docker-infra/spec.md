## ADDED Requirements

### Requirement: Docker Compose development environment
The system SHALL provide a `docker-compose.yml` that orchestrates 3 services: `db` (PostgreSQL 15-alpine), `backend` (Python 3.11-slim with FastAPI), and `frontend` (Node 20-alpine with Vite). All services SHALL share a `foodstore_network` internal network.

#### Scenario: First-time setup
- **WHEN** a developer runs `docker compose up -d --build` in the project root
- **THEN** all 3 services start with healthy status within 60 seconds

#### Scenario: Database health check
- **WHEN** the `db` service starts
- **THEN** `pg_isready` passes before `backend` attempts to connect

#### Scenario: Backend waits for healthy DB
- **WHEN** `backend` service starts
- **THEN** it SHALL NOT start until `db` service reports `service_healthy`

#### Scenario: Hot-reload backend
- **WHEN** a Python file in `backend/` is modified on the host
- **THEN** uvicorn SHALL reload automatically without restarting the container

#### Scenario: Hot-reload frontend
- **WHEN** a TypeScript/TSX file in `frontend/` is modified on the host
- **THEN** Vite HMR SHALL reflect the change in the browser without full page reload

### Requirement: Docker Compose production override
The system SHALL provide a `docker-compose.prod.yml` override that uses multi-stage builds, removes bind mounts, runs backend with multiple workers, and serves frontend via Nginx on port 80.

#### Scenario: Production build
- **WHEN** a developer runs `docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build`
- **THEN** frontend serves static assets via Nginx on port 80 with SPA fallback

### Requirement: Data persistence via named volume
The system SHALL use a named volume `pgdata` for PostgreSQL data that survives `docker compose down`.

#### Scenario: Data survives restart
- **WHEN** `docker compose down` is executed (without `-v`)
- **THEN** PostgreSQL data persists and is available on next `docker compose up`

### Requirement: Environment files
The system SHALL provide `.env.example` files at root, `backend/`, and `frontend/` levels with all required variables documented but values empty.

#### Scenario: Missing env file
- **WHEN** a developer clones the repo without creating `.env` files
- **THEN** Docker Compose SHALL fail with a clear error indicating which variables are missing

### Requirement: Dockerignore files
The system SHALL provide `.dockerignore` for both `backend/` and `frontend/` excluding `.env`, `node_modules`, `__pycache__`, `.git`, and build artifacts.

#### Scenario: Secrets excluded from images
- **WHEN** Docker builds the backend or frontend image
- **THEN** `.env` files SHALL NOT be present in the built image
