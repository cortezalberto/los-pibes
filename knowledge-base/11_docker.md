# 11 — Docker y Contenerización

---

## Estrategia de Contenerización

Food Store usa Docker para garantizar paridad entre entornos de desarrollo, testing y producción. La estrategia se basa en:

- **Multi-stage builds** para minimizar el tamaño de las imágenes de producción.
- **Docker Compose** como orquestador local para levantar todos los servicios con un solo comando.
- **Variables de entorno** montadas vía `.env` — nunca embebidas en la imagen.
- **Hot-reload** en desarrollo mediante bind mounts (tanto backend como frontend).

### Servicios

| Servicio   | Imagen base           | Puerto (dev) | Puerto (prod) | Descripción                       |
|------------|-----------------------|:------------:|:-------------:|-----------------------------------|
| `db`       | `postgres:15-alpine`  | 5432         | 5432          | PostgreSQL 15 con datos persistidos en volume |
| `backend`  | `python:3.11-slim`    | 8000         | 8000          | FastAPI + Uvicorn (ASGI)          |
| `frontend` | `node:20-alpine`      | 5173         | 80            | Vite dev server / Nginx (prod)    |

### Diagrama de Red

```
┌─────────────────────────────────────────────┐
│              foodstore_network              │
│                                             │
│   ┌──────────┐  ┌──────────┐  ┌──────────┐ │
│   │    db     │  │ backend  │  │ frontend │ │
│   │  :5432   │←─│  :8000   │←─│  :5173   │ │
│   └──────────┘  └──────────┘  └──────────┘ │
│                                             │
└─────────────────────────────────────────────┘
```

El frontend se comunica con el backend vía la red interna de Docker (por nombre de servicio). El backend se conecta a la DB también por nombre de servicio (`db`).

---

## Dockerfile — Backend

### Desarrollo

```dockerfile
# backend/Dockerfile
FROM python:3.11-slim AS base

WORKDIR /app

# Dependencias del sistema
RUN apt-get update && \
    apt-get install -y --no-install-recommends gcc libpq-dev && \
    rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
```

### Producción (multi-stage)

```dockerfile
# backend/Dockerfile.prod
# ---------- Stage 1: dependencias ----------
FROM python:3.11-slim AS builder

WORKDIR /app

RUN apt-get update && \
    apt-get install -y --no-install-recommends gcc libpq-dev && \
    rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt

# ---------- Stage 2: runtime ----------
FROM python:3.11-slim AS runtime

WORKDIR /app

RUN apt-get update && \
    apt-get install -y --no-install-recommends libpq5 curl && \
    rm -rf /var/lib/apt/lists/*

COPY --from=builder /install /usr/local
COPY . .

# Usuario no-root
RUN adduser --disabled-password --no-create-home appuser
USER appuser

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "4"]
```

> **Nota:** En producción se usan `--workers 4` (ajustar según CPU disponible) y se elimina `--reload`.

---

## Dockerfile — Frontend

### Desarrollo

```dockerfile
# frontend/Dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json .
RUN npm ci

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
```

### Producción (multi-stage con Nginx)

```dockerfile
# frontend/Dockerfile.prod
# ---------- Stage 1: build ----------
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json .
RUN npm ci

COPY . .
RUN npm run build

# ---------- Stage 2: serve ----------
FROM nginx:alpine AS runtime

# Configuración personalizada de nginx para SPA
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### Configuración Nginx para SPA

```nginx
# frontend/nginx.conf
server {
    listen 80;
    server_name _;

    root /usr/share/nginx/html;
    index index.html;

    # SPA fallback — todas las rutas caen a index.html
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Proxy reverso al backend (solo en producción si se necesita)
    location /api/ {
        proxy_pass http://backend:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Cache de assets estáticos
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff2?)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

---

## Docker Compose — Desarrollo

```yaml
# docker-compose.yml
services:
  db:
    image: postgres:15-alpine
    restart: unless-stopped
    environment:
      POSTGRES_DB: ${POSTGRES_DB:-foodstore}
      POSTGRES_USER: ${POSTGRES_USER:-foodstore}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-foodstore_dev}
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER:-foodstore}"]
      interval: 5s
      timeout: 5s
      retries: 5

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    restart: unless-stopped
    env_file:
      - ./backend/.env
    environment:
      DATABASE_URL: postgresql+asyncpg://${POSTGRES_USER:-foodstore}:${POSTGRES_PASSWORD:-foodstore_dev}@db:5432/${POSTGRES_DB:-foodstore}
    ports:
      - "8000:8000"
    volumes:
      - ./backend:/app       # Hot-reload: cambios reflejados al instante
    depends_on:
      db:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/docs"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 15s

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    restart: unless-stopped
    env_file:
      - ./frontend/.env
    ports:
      - "5173:5173"
    volumes:
      - ./frontend:/app       # Hot-reload
      - /app/node_modules     # Aislamos node_modules del host
    depends_on:
      - backend

volumes:
  pgdata:
    driver: local
```

### Puntos Clave del Compose de Desarrollo

| Aspecto | Detalle |
|---------|---------|
| **Health check de DB** | `pg_isready` — el backend NO arranca hasta que PostgreSQL acepta conexiones |
| **Health check de Backend** | `curl` al endpoint `/docs` de Swagger — verifica que la app levantó correctamente |
| **Hot-reload backend** | Bind mount de `./backend:/app` + uvicorn con `--reload` |
| **Hot-reload frontend** | Bind mount de `./frontend:/app` con volume anónimo para `node_modules` |
| **Persistencia de datos** | Named volume `pgdata` — los datos de PostgreSQL sobreviven a `docker compose down` |
| **Variables de entorno** | Archivo `.env` montado vía `env_file` — nunca se embeben en la imagen |
| **DATABASE_URL** | Se sobreescribe en `environment` para usar el hostname `db` (nombre del servicio Docker) |

---

## Docker Compose — Producción (overrides)

```yaml
# docker-compose.prod.yml
services:
  db:
    environment:
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}  # Obligatorio en prod, sin default
    ports: []                                   # No exponer DB al host en producción

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile.prod
    volumes: []                                 # Sin bind mounts en producción
    environment:
      DATABASE_URL: postgresql+asyncpg://${POSTGRES_USER}:${POSTGRES_PASSWORD}@db:5432/${POSTGRES_DB}

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile.prod
    ports:
      - "80:80"                                 # Nginx sirve en puerto 80
    volumes: []                                 # Sin bind mounts en producción
```

### Uso

```bash
# Levantar producción (merge de ambos compose files)
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

### Diferencias Dev vs Prod

| Aspecto | Desarrollo | Producción |
|---------|-----------|------------|
| Backend CMD | `uvicorn ... --reload` | `uvicorn ... --workers 4` |
| Frontend | Vite dev server (:5173) | Nginx sirviendo build estático (:80) |
| Volumes | Bind mounts para hot-reload | Sin bind mounts — código copiado en imagen |
| DB puertos | 5432 expuesto al host | No expuesto (solo red interna) |
| `.env` defaults | Valores de desarrollo | Sin defaults — falla si faltan |

---

## Archivos .dockerignore

### Backend (`backend/.dockerignore`)

```
__pycache__
*.pyc
*.pyo
.git
.env
.venv
venv
*.egg-info
.pytest_cache
.mypy_cache
.coverage
htmlcov
alembic/versions/__pycache__
```

### Frontend (`frontend/.dockerignore`)

```
node_modules
dist
.git
.env
.env.local
.env.*.local
*.log
coverage
.vscode
.idea
```

> **Regla:** El `.env` SIEMPRE va en `.dockerignore`. Las variables de entorno se montan en runtime, nunca se copian a la imagen.

---

## Variables de Entorno

### Archivo `.env` raíz (para Docker Compose)

```env
# PostgreSQL
POSTGRES_DB=foodstore
POSTGRES_USER=foodstore
POSTGRES_PASSWORD=foodstore_dev

# Estos los consume docker-compose.yml para construir DATABASE_URL
```

### Archivo `backend/.env`

```env
SECRET_KEY=tu-clave-secreta-de-desarrollo
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7
CORS_ORIGINS=http://localhost:5173,http://localhost:80
MP_ACCESS_TOKEN=TEST-xxx
MP_PUBLIC_KEY=TEST-xxx
MP_NOTIFICATION_URL=https://tu-ngrok-o-tunnel.url/api/v1/pagos/webhook
```

### Archivo `frontend/.env`

```env
VITE_API_URL=http://localhost:8000/api/v1
VITE_MP_PUBLIC_KEY=TEST-xxx
```

> **IMPORTANTE:** Nunca commitear archivos `.env` al repositorio. Agregar `.env*` al `.gitignore`. Proveer un `.env.example` con las claves vacías como referencia.

---

## Comandos de Uso Diario

### Construcción y Levantamiento

```bash
# Construir imágenes (primera vez o después de cambios en Dockerfile/dependencias)
docker compose build

# Levantar todos los servicios (modo detached)
docker compose up -d

# Construir + levantar en un solo paso
docker compose up -d --build

# Ver logs en tiempo real (todos los servicios)
docker compose logs -f

# Ver logs de un servicio específico
docker compose logs -f backend

# Detener todos los servicios
docker compose down

# Detener y ELIMINAR los volúmenes (reset completo de DB)
docker compose down -v
```

### Ejecutar Comandos Dentro de Contenedores

```bash
# Abrir shell en el backend
docker compose exec backend bash

# Abrir shell en el frontend
docker compose exec frontend sh

# Conectarse a PostgreSQL
docker compose exec db psql -U foodstore -d foodstore
```

### Migraciones (Alembic)

```bash
# Ejecutar migraciones pendientes
docker compose exec backend alembic upgrade head

# Crear nueva migración
docker compose exec backend alembic revision --autogenerate -m "descripcion del cambio"

# Revertir última migración
docker compose exec backend alembic downgrade -1

# Ver estado de migraciones
docker compose exec backend alembic current
```

### Seed de Datos

```bash
# Ejecutar seed idempotente (roles, estados, métodos de pago, admin)
docker compose exec backend python -m app.db.seed
```

### Troubleshooting

```bash
# Ver estado de los contenedores (incluye health status)
docker compose ps

# Reconstruir un servicio específico sin cache
docker compose build --no-cache backend

# Reiniciar un servicio
docker compose restart backend

# Ver uso de recursos
docker stats
```

---

## Health Checks

### PostgreSQL

```yaml
healthcheck:
  test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER:-foodstore}"]
  interval: 5s
  timeout: 5s
  retries: 5
```

`pg_isready` verifica que PostgreSQL acepta conexiones. El backend usa `depends_on` con `condition: service_healthy` para NO arrancar hasta que la DB esté lista.

### Backend (FastAPI)

```yaml
healthcheck:
  test: ["CMD", "curl", "-f", "http://localhost:8000/docs"]
  interval: 10s
  timeout: 5s
  retries: 5
  start_period: 15s
```

Se verifica que el endpoint `/docs` (Swagger UI) responda con HTTP 200. El `start_period` da 15 segundos para que la app arranque antes de considerar fallos.

> **Mejora futura:** Implementar un endpoint `/health` dedicado que verifique la conexión a la DB y retorne el estado de cada componente.

---

## Flujo Completo — Primer Setup

```bash
# 1. Clonar el repositorio
git clone <repo-url> && cd food-store

# 2. Copiar archivos de entorno desde los ejemplos
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 3. Levantar todo (construye imágenes + inicia servicios)
docker compose up -d --build

# 4. Esperar que los health checks pasen
docker compose ps    # Verificar que todos estén "healthy"

# 5. Ejecutar migraciones
docker compose exec backend alembic upgrade head

# 6. Ejecutar seed
docker compose exec backend python -m app.db.seed

# 7. Verificar
# - Backend:  http://localhost:8000/docs  (Swagger UI)
# - Frontend: http://localhost:5173       (Vite dev server)
# - DB:       localhost:5432              (con cualquier cliente PostgreSQL)
```

---

*Documento generado el 2026-04-02 como parte de la base de conocimiento de Food Store v5.0.*
