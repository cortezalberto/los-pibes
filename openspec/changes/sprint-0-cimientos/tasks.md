## 1. Infraestructura Docker y Proyecto (T0.1)

- [x] 1.1 Crear estructura de directorios raíz: `backend/`, `frontend/`, `.env.example` (raíz, backend, frontend)
- [x] 1.2 Crear `backend/Dockerfile` (dev: python:3.11-slim, uvicorn --reload)
- [x] 1.3 Crear `backend/Dockerfile.prod` (multi-stage: builder + runtime, usuario no-root, workers)
- [x] 1.4 Crear `frontend/Dockerfile` (dev: node:20-alpine, npm run dev --host)
- [x] 1.5 Crear `frontend/Dockerfile.prod` (multi-stage: builder + nginx:alpine con SPA fallback)
- [x] 1.6 Crear `frontend/nginx.conf` (SPA fallback, proxy /api/ a backend, cache assets estáticos)
- [x] 1.7 Crear `docker-compose.yml` (db + backend + frontend, health checks, hot-reload volumes, pgdata named volume)
- [x] 1.8 Crear `docker-compose.prod.yml` (override: sin bind mounts, workers, nginx en port 80, DB no expuesta)
- [x] 1.9 Crear `.gitignore` raíz (node_modules, __pycache__, .env*, dist, venv, .pytest_cache, pgdata)
- [x] 1.10 Crear `backend/.dockerignore` y `frontend/.dockerignore`
- [x] 1.11 Crear `README.md` con instrucciones de setup (clone, cp .env, docker compose up, alembic, seed, verificar)

## 2. Backend Core — FastAPI + Config (T0.2)

- [x] 2.1 Crear `backend/requirements.txt` con dependencias: fastapi, uvicorn[standard], sqlmodel, asyncpg, alembic, pydantic-settings, passlib[bcrypt], python-jose[cryptography], slowapi, python-multipart
- [x] 2.2 Crear `backend/app/__init__.py` y estructura de paquetes
- [x] 2.3 Crear `backend/app/core/config.py` con Settings(BaseSettings): DATABASE_URL, SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES, REFRESH_TOKEN_EXPIRE_DAYS, CORS_ORIGINS, MP_ACCESS_TOKEN, MP_PUBLIC_KEY, MP_NOTIFICATION_URL
- [x] 2.4 Crear `backend/app/main.py` con FastAPI app, CORS middleware, slowapi limiter, Swagger/ReDoc habilitados
- [x] 2.5 Crear directorios de módulos vacíos con `__init__.py`: auth, usuarios, categorias, productos, pedidos, pagos, admin, direcciones

## 3. Base de Datos — Engine, Alembic, Seed (T0.3)

- [x] 3.1 Crear `backend/app/core/database.py` con create_async_engine + async_sessionmaker + get_session dependency
- [x] 3.2 Inicializar Alembic: `alembic init -t async alembic/`, configurar `env.py` con target_metadata, compare_type=True
- [x] 3.3 Crear modelos SQLModel catálogo: `Rol`, `EstadoPedido`, `FormaPago` con PK semántica (codigo VARCHAR(20))
- [x] 3.4 Crear modelo `Usuario` (id, nombre, apellido, email, password_hash, telefono, activo, creado_en, actualizado_en, eliminado_en)
- [x] 3.5 Crear modelo `UsuarioRol` (usuario_id FK, rol_codigo FK, PK compuesta)
- [x] 3.6 Generar y aplicar migración inicial: `alembic revision --autogenerate -m "catalogs_and_users"`
- [x] 3.7 Crear `backend/app/core/security.py` con hash_password(pwd) y verify_password(pwd, hash) usando bcrypt cost 12
- [x] 3.8 Crear `backend/app/db/__init__.py` y `backend/app/db/seed.py` idempotente: 4 roles + 6 estados + 3 formas pago + admin user con bcrypt hash

## 4. Patrones Base Backend (T0.6)

- [x] 4.1 Crear `backend/app/core/base_repository.py` con BaseRepository[T] genérico: get_by_id, list_all (skip/limit, excluye soft-deleted), count, create (flush+refresh), update (flush+refresh), soft_delete (set eliminado_en), hard_delete
- [x] 4.2 Crear `backend/app/core/uow.py` con UnitOfWork: async context manager, __aenter__ crea session, __aexit__ commit/rollback/close
- [x] 4.3 Crear `backend/app/dependencies.py` con get_current_user() stub (retorna test user dict) y require_role(roles) stub (permite todo) — marcados con # TODO: Sprint 1

## 5. Frontend Core — React + Vite + Tailwind (T0.4)

- [x] 5.1 Scaffold Vite project en `frontend/`: `npm create vite@latest . -- --template react-ts`
- [x] 5.2 Instalar dependencias: react-router-dom, @tanstack/react-query, zustand, axios, tailwindcss, postcss, autoprefixer
- [x] 5.3 Configurar Tailwind CSS: `tailwind.config.js` + `postcss.config.js` + importar en styles
- [x] 5.4 Crear estructura FSD: src/app/, src/pages/, src/features/ (auth, store, pedidos, admin), src/hooks/, src/shared/ (stores, api, components), src/types/
- [x] 5.5 Crear `src/app/providers.tsx` con QueryClientProvider (staleTime, retry config)
- [x] 5.6 Crear `src/app/router.tsx` con React Router v6, React.lazy para: CatalogoPage, CheckoutPage, MisPedidosPage, admin/DashboardPage, admin/PedidosAdminPage
- [x] 5.7 Crear placeholder pages (contenido mínimo: nombre de la página) para cada ruta
- [x] 5.8 Crear `src/types/index.ts` con interfaces: Usuario, Rol, Producto, Categoria, Ingrediente, Pedido, DetallePedido, Pago, CartItem, DireccionEntrega, EstadoPedido, FormaPago

## 6. Stores Zustand (T0.7)

- [x] 6.1 Crear `src/shared/stores/authStore.ts`: persist, accessToken, usuario, isAuthenticated, login(), updateTokens(), logout(), reset() + selectores nombrados
- [x] 6.2 Crear `src/shared/stores/cartStore.ts`: persist, items[], addItem (acumula), removeItem, updateQuantity, clearCart, totalItems(), totalPrice() + selectores + EMPTY_ITEMS const
- [x] 6.3 Crear `src/shared/stores/paymentStore.ts`: sin persist, status (idle|processing|success|failure|pending), mpPaymentId, error, setStatus(), reset() + selectores
- [x] 6.4 Crear `src/shared/stores/uiStore.ts`: sin persist, cartOpen, sidebarOpen, activeModal, toggleCart(), toggleSidebar(), setModal() + selectores
- [x] 6.5 Crear `src/shared/stores/index.ts` barrel export

## 7. HTTP Layer — Axios (T0.8)

- [x] 7.1 Crear `src/shared/api/axios.ts` con instancia Axios: baseURL desde VITE_API_URL, Content-Type json
- [x] 7.2 Agregar request interceptor: leer accessToken de authStore.getState(), adjuntar Bearer header si existe
- [x] 7.3 Agregar response interceptor 401: intentar refresh (POST /api/v1/auth/refresh), si ok → updateTokens + retry original, si falla → logout + redirect /login. Manejar concurrencia con promise queue
- [x] 7.4 Agregar response error handler para toast: extraer detail de RFC 7807, mostrar toast para 400/403/404/409/422, ignorar 401

## 8. Error Handling (T0.5)

- [x] 8.1 Crear `backend/app/core/exceptions.py` con NotFoundError, ForbiddenError, ValidationError, ConflictError
- [x] 8.2 Registrar exception handlers globales en main.py: HTTPException → RFC 7807, RequestValidationError → 422 con field, Exception → 500 + log
- [x] 8.3 Crear `src/shared/components/Toast.tsx` (o integrar librería como react-hot-toast): success, error, warning, info con auto-dismiss 5s
- [x] 8.4 Wiring: conectar Axios error handler (tarea 7.4) con el sistema de toast

## 9. Verificación Final

- [x] 9.1 Verificar `docker compose up -d --build` levanta los 3 servicios healthy
- [x] 9.2 Verificar `docker compose exec backend alembic upgrade head` crea tablas sin errores
- [x] 9.3 Verificar `docker compose exec backend python -m app.db.seed` carga datos sin errores (y re-ejecutar sin duplicados)
- [x] 9.4 Verificar `http://localhost:8000/docs` muestra Swagger UI
- [x] 9.5 Verificar `http://localhost:5173` muestra la aplicación React
- [x] 9.6 Verificar que los 4 stores Zustand están tipados y exportan selectores
- [x] 9.7 Verificar que la instancia Axios tiene interceptores configurados
