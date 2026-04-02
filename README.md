# Food Store

E-commerce full-stack de productos alimenticios. TPI — Programación 4, TUP.

## Tech Stack

- **Backend:** FastAPI + SQLModel + PostgreSQL 15 + Alembic
- **Frontend:** React 18 + TypeScript + Vite + Tailwind CSS
- **State:** Zustand (client) + TanStack Query (server)
- **Payments:** MercadoPago Checkout API
- **Containers:** Docker + Docker Compose

## Quick Start (Docker)

```bash
# 1. Clonar el repositorio
git clone <repo-url> && cd food-store

# 2. Copiar archivos de entorno
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 3. Levantar todos los servicios
docker compose up -d --build

# 4. Esperar que los health checks pasen
docker compose ps

# 5. Ejecutar migraciones
docker compose exec backend alembic upgrade head

# 6. Ejecutar seed (idempotente)
docker compose exec backend python -m app.db.seed

# 7. Verificar
# Backend:  http://localhost:8000/docs  (Swagger UI)
# Frontend: http://localhost:5173       (Vite dev server)
```

## Quick Start (Local — sin Docker)

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
# Asegurar que PostgreSQL esté corriendo y configurar backend/.env
alembic upgrade head
python -m app.db.seed
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Servicios y Puertos

| Servicio | Puerto (dev) | Puerto (prod) |
|----------|:------------:|:-------------:|
| PostgreSQL | 5432 | no expuesto |
| Backend (FastAPI) | 8000 | 8000 |
| Frontend (Vite/Nginx) | 5173 | 80 |

## Credenciales Sandbox

- **Admin:** admin@foodstore.com / Admin1234!

## Producción

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

## Documentación

La especificación completa del proyecto vive en [`knowledge-base/`](knowledge-base/README.md).
