## Why

Food Store es un e-commerce full-stack que no tiene código fuente aún — solo especificación completa (v5.0). Para que cualquier funcionalidad posterior pueda implementarse, necesitamos los cimientos: infraestructura Docker, scaffolding de backend (FastAPI) y frontend (React+Vite), conexión a base de datos con Alembic, patrones base (Unit of Work, BaseRepository, dependencias de auth), stores Zustand, instancia Axios con interceptores JWT, y manejo de errores estandarizado. Sin esto, ninguna de las 77 historias de usuario puede comenzarse.

Este es el Sprint 0 — EPIC 00: comprende las tareas T0.1 a T0.8 del mapa de dependencias (CLAUDE.md §12).

## What Changes

- Scaffold monorepo con estructura `backend/` (feature-first) y `frontend/` (Feature-Sliced Design)
- Docker Compose para desarrollo (PostgreSQL 15, FastAPI, Vite) con health checks y hot-reload
- Docker Compose override para producción (multi-stage builds, Nginx)
- Backend core: FastAPI app (`main.py`), config con pydantic-settings, CORS middleware
- Base de datos: engine async con `asyncpg`, `database.py`, Alembic init con migraciones de catálogos, seed script idempotente (4 roles, 6 estados pedido, 3 formas de pago, usuario admin)
- Patrones base: `BaseRepository[T]` genérico, `UnitOfWork` como context manager, `dependencies.py` con `get_current_user()` y `require_role()`
- Frontend core: Vite + React 18 + TypeScript + Tailwind CSS, router base con lazy loading, providers (QueryClient, Router)
- 4 Stores Zustand: `authStore` (persist), `cartStore` (persist), `paymentStore` (efímero), `uiStore` (efímero)
- Axios instance con interceptores: auto-attach Bearer token, refresh transparente en 401
- Error handling: exception handlers RFC 7807 en backend, toast component en frontend
- `.env.example` completos para backend, frontend y raíz (Docker Compose)
- `.gitignore`, `.dockerignore` para backend y frontend
- `README.md` con instrucciones de setup

## Capabilities

### New Capabilities
- `docker-infra`: Contenerización completa del proyecto — Docker Compose dev/prod, Dockerfiles multi-stage, volumes, health checks, network interna
- `backend-core`: Scaffolding FastAPI con config, CORS, main.py, estructura feature-first de módulos
- `database-layer`: Engine async PostgreSQL, session factory, Alembic migrations, seed data idempotente
- `base-patterns`: BaseRepository[T] genérico, UnitOfWork context manager, dependencies de auth (get_current_user, require_role)
- `frontend-core`: Scaffolding React+Vite+TS+Tailwind con FSD, router, providers, tipos base
- `client-state`: 4 stores Zustand tipados con persist middleware donde corresponda
- `http-layer`: Instancia Axios con interceptores JWT (Bearer auto-attach + refresh transparente en 401)
- `error-handling`: Manejo estandarizado de errores RFC 7807 en backend + toast notifications en frontend

### Modified Capabilities

(No existen capabilities previas — este es el primer change del proyecto.)

## Impact

- **Código nuevo:** `backend/` y `frontend/` completos como scaffold funcional
- **Infraestructura:** Docker Compose + Dockerfiles + nginx.conf + .env files
- **Base de datos:** PostgreSQL 15 con tablas catálogo (Rol, EstadoPedido, FormaPago) + usuario admin
- **Dependencias Python:** FastAPI, SQLModel, asyncpg, alembic, pydantic-settings, passlib[bcrypt], python-jose, slowapi, uvicorn
- **Dependencias Node:** React, react-dom, react-router-dom, @tanstack/react-query, zustand, axios, tailwindcss, vite, typescript
- **APIs:** Ningún endpoint funcional aún (solo `/docs` de Swagger vacío) — los endpoints vienen en Sprint 1
- **Criterios de entrega satisfechos:** CE-01, CE-02, CE-03, CE-04, CE-05, CE-06, CE-07, CE-11 (parcial)
