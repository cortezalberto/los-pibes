# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Food Store SDD (Spec-Driven Development)

> **Fuente única de verdad** para el desarrollo del proyecto Food Store.
> Contiene: contexto del proyecto, stack técnico, arquitectura, convenciones de código, mapa de dependencias de implementación y workflow SDD completo.

---

## 1. Project Overview

**Food Store** — E-commerce full-stack de productos alimenticios.
Proyecto académico (TPI — Programación 4, TUP).
Estado actual: **implementación completa — 31 tareas en 9 sprints finalizados.** Specs v5.0 en `/knowledge-base/`, changes archivados en `/openspec/changes/`.
Metodología: **Spec-Driven Development (SDD) vía OPSX (OpenSpec).**

### Knowledge Base

Toda la especificación vive en `/knowledge-base/` (12 archivos markdown). Orden de lectura para onboarding:

1. `01_vision_y_objetivos.md` + `03_actores_y_roles.md` — dominio y actores
2. `04_modelo_de_datos.md` — ERD v5.0, 3 dominios, todas las entidades
3. `05_reglas_de_negocio.md` — ~50 reglas (RN-AU, RN-RB, RN-CA, RN-PE, RN-FS, RN-PA, RN-DA)
4. `02_descripcion_general.md` + `08_arquitectura_propuesta.md` — stack, patrones, estructura, seguridad
5. `07_flujos_principales.md` — 7 flujos detallados (auth, catálogo, pedido UoW, pago, FSM, webhook, refresh)
6. `06_funcionalidades.md` — 77 user stories en 19 épicas
7. `12_mapa_dependencias.md` — DAG de 31 tareas, camino crítico, paralelismo, migraciones/seed
8. `09_decisiones_y_supuestos.md` — 22 decisiones de diseño + 10 supuestos
9. `10_preguntas_abiertas.md` — 5 inconsistencias resueltas + 10 preguntas abiertas
10. `11_docker.md` — Dockerfiles multi-stage, docker-compose dev/prod, health checks

---

## 2. Tech Stack

| Capa | Tecnología | Versión |
|------|-----------|---------|
| **Backend framework** | FastAPI (ASGI, async) | latest |
| **ORM** | SQLModel (SQLAlchemy + Pydantic) | latest |
| **Database** | PostgreSQL | 15 |
| **Migrations** | Alembic | latest |
| **Frontend framework** | React + TypeScript | 18 |
| **Build tool** | Vite | latest |
| **CSS** | Tailwind CSS | latest |
| **Server state** | TanStack Query | 5.x |
| **Client state** | Zustand | 4.x (4 stores) |
| **Forms** | TanStack Form | latest |
| **HTTP client** | Axios (JWT interceptor) | latest |
| **Payments** | MercadoPago Checkout API | SDK Python + @mercadopago/sdk-react |
| **Auth** | JWT HS256 (access 30min + refresh 7d) | bcrypt cost ≥12, RBAC 4 roles |
| **Containers** | Docker + Docker Compose | latest |

---

## 3. Commands

### Backend (local)

```bash
pip install -r requirements.txt
alembic upgrade head
python -m app.db.seed              # idempotent: roles, estados, formas de pago, admin
uvicorn app.main:app --reload      # API :8000, Swagger /docs, ReDoc /redoc
```

### Frontend (local)

```bash
npm install
npm run dev                        # Vite :5173
npm run build                      # build de producción
```

### Docker (Development)

```bash
docker compose up -d --build       # levantar todo
docker compose logs -f             # logs en tiempo real
docker compose down                # detener
docker compose down -v             # detener + reset DB
docker compose exec backend alembic upgrade head
docker compose exec backend python -m app.db.seed
docker compose exec backend bash
docker compose exec frontend sh
docker compose exec db psql -U foodstore -d foodstore
```

### Docker (Production)

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

### Puertos

| Servicio | Dev | Prod |
|----------|:---:|:----:|
| `db` | 5432 | no expuesto |
| `backend` | 8000 | 8000 |
| `frontend` | 5173 | 80 (nginx) |

---

## 4. Architecture

### 4.1 Backend: Layered + Feature-First

```
Router → Service → Unit of Work (UoW) → Repository → Model
```

**Regla de oro:** Ninguna capa importa de una capa superior. Flujo de dependencias estrictamente unidireccional.

**Estructura de directorios:**

```
app/
├── core/
│   ├── config.py          # pydantic-settings
│   ├── database.py        # engine async + session factory
│   ├── security.py        # bcrypt hash, JWT encode/decode
│   └── uow.py             # UnitOfWork context manager
├── modules/
│   ├── auth/              # model, schemas, repo, service, router
│   ├── usuarios/
│   ├── direcciones/
│   ├── categorias/
│   ├── productos/
│   ├── pedidos/
│   ├── pagos/
│   └── admin/
├── db/
│   └── seed.py            # datos iniciales idempotentes
├── dependencies.py        # get_current_user(), require_role()
└── main.py                # FastAPI app, CORS, rate limiting, routers
```

**Patrones obligatorios:**

| Patrón | Descripción |
|--------|-------------|
| **UoW (Unit of Work)** | Context manager → commit/rollback atómico. Services NUNCA llaman `session.commit()` directamente. |
| **BaseRepository[T]** | CRUD genérico. Repos de dominio heredan y agregan queries específicas. |
| **Soft Delete** | `eliminado_en` TIMESTAMPTZ en todas las entidades. NUNCA borrado físico. |
| **Snapshot** | Precios y direcciones se copian al crear pedido (inmutables). |
| **Audit Trail** | `HistorialEstadoPedido` — append-only (solo INSERT, nunca UPDATE/DELETE). |
| **FSM** | Transiciones de pedido validadas en Service contra mapa de transiciones. |
| **Idempotent Payments** | UUID `idempotency_key` enviado a MP. Sin cobros duplicados. |
| **Thin Routers** | Routers solo: Depends, auth check, delegar a service, retornar. CERO lógica de negocio. |

### 4.2 Frontend: Feature-Sliced Design (FSD)

```
Pages → Features → Hooks/Stores → API → Types
```

**Estructura de directorios:**

```
src/
├── app/
│   ├── providers.tsx      # QueryClientProvider, RouterProvider
│   ├── router.tsx         # rutas con lazy loading
│   └── styles/
├── pages/
│   ├── CatalogoPage.tsx
│   ├── CheckoutPage.tsx
│   ├── MisPedidosPage.tsx
│   └── admin/
├── features/
│   ├── auth/              # LoginForm, RegisterForm, ProtectedRoute
│   ├── store/             # CatalogoGrid, CartDrawer, CheckoutForm, CardPayment
│   ├── pedidos/           # PedidosList, PedidoDetail, HistorialTimeline
│   └── admin/             # Dashboard, CRUDs, GestionPedidos, StockTable
├── hooks/                 # Custom hooks con TanStack Query
├── shared/
│   ├── stores/            # 4 Zustand stores
│   ├── api/               # Axios instance + interceptores
│   └── components/        # UI compartidos (Button, Input, Modal, Toast...)
└── types/
    └── index.ts
```

**Separación de estado (INVIOLABLE):**

| Tipo | Herramienta | Ejemplo |
|------|-------------|---------|
| Estado del CLIENTE | Zustand (persist) | carrito, sesión auth, UI |
| Estado del SERVIDOR | TanStack Query | productos, pedidos, usuarios |

NUNCA mezclar. TanStack Query maneja caché/revalidación. Zustand maneja estado sin fuente en servidor.

**4 Stores Zustand:**

| Store | Persiste | Contenido |
|-------|:--------:|-----------|
| `authStore` | ✅ | accessToken, usuario, isAuthenticated |
| `cartStore` | ✅ | items[], totalItems(), totalPrice() |
| `paymentStore` | ❌ | status, mpPaymentId, error |
| `uiStore` | ❌ | cartOpen, sidebarOpen, modals |

---

## 5. Database Domains (3)

### Dominio 1 — Identidad y Acceso
`Usuario`, `Rol` (PK semántica: ADMIN/STOCK/PEDIDOS/CLIENT), `UsuarioRol` (M2M), `RefreshToken`, `DireccionEntrega`

### Dominio 2 — Catálogo
`Categoria` (self-ref jerárquica), `Producto`, `Ingrediente` (`es_alergeno`), `ProductoCategoria` (M2M), `ProductoIngrediente` (M2M)

### Dominio 3 — Ventas y Trazabilidad
`Pedido` (FSM), `DetallePedido` (snapshots), `HistorialEstadoPedido` (append-only), `EstadoPedido`, `FormaPago`, `Pago`

### Seed Data (idempotente — `INSERT ... ON CONFLICT DO NOTHING`)

```
1. Rol: ADMIN, STOCK, PEDIDOS, CLIENT
2. EstadoPedido: PENDIENTE, CONFIRMADO, EN_PREP, EN_CAMINO, ENTREGADO, CANCELADO
3. FormaPago: MERCADOPAGO, EFECTIVO, TRANSFERENCIA
4. Usuario admin: admin@foodstore.com / Admin1234! → rol ADMIN
```

---

## 6. Key Domain Patterns

### Order FSM
```
PENDIENTE → CONFIRMADO → EN_PREP → EN_CAMINO → ENTREGADO
     ↓           ↓           ↓
  CANCELADO   CANCELADO   CANCELADO (solo ADMIN)
```
Terminales: `ENTREGADO`, `CANCELADO`. Sin saltos ni retrocesos.

### Payment Flow
Tarjeta tokenizada en browser (PCI SAQ-A) → `card_token` viaja al backend → `idempotency_key` UUID → webhook IPN verifica contra API MP → si `approved` → FSM `PENDIENTE→CONFIRMADO` + decrementa stock.

### Token Rotation
En refresh: token viejo revocado + nuevo par emitido. Reuso de token revocado → revocar TODOS los tokens del usuario.

### RBAC
4 roles: ADMIN, STOCK, PEDIDOS, CLIENT. M2M vía `UsuarioRol`. Último ADMIN no puede ser degradado.

---

## 7. API Conventions

- Base path: `/api/v1`
- Errores: RFC 7807 (`{ "detail", "code", "field" }`)
- Paginación: `?page=1&size=20` → `{ items, total, page, size, pages }`
- Todos los GETs excluyen soft-deleted automáticamente
- Rutas públicas: `/auth/register`, `/auth/login`, `/auth/refresh`, `/productos`, `/productos/{id}`, `/categorias`

---

## 8. Environment Variables

### Backend `.env`

| Variable | Descripción |
|----------|-------------|
| `DATABASE_URL` | `postgresql+asyncpg://user:pass@localhost:5432/foodstore` |
| `SECRET_KEY` | Clave JWT (min 32 chars) |
| `ALGORITHM` | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `30` |
| `REFRESH_TOKEN_EXPIRE_DAYS` | `7` |
| `CORS_ORIGINS` | `["http://localhost:5173"]` |
| `MP_ACCESS_TOKEN` | Access Token MercadoPago |
| `MP_PUBLIC_KEY` | Public Key MercadoPago |
| `MP_NOTIFICATION_URL` | URL webhook IPN |

### Frontend `.env`

| Variable | Descripción |
|----------|-------------|
| `VITE_API_URL` | `http://localhost:8000` |
| `VITE_MP_PUBLIC_KEY` | Public Key MP |

---

## 9. Coding Conventions

### Backend — Convenciones Python/FastAPI

- **Routers DELGADOS:** Solo Depends, auth, delegar, retornar. CERO lógica de negocio en routers.
- **Services STATELESS:** Toda la lógica de negocio en services. Consumen UoW.
- **UoW obligatorio:** Toda operación de escritura usa `async with uow:`. Nunca `session.commit()` directo.
- **Soft delete:** `eliminado_en = datetime.utcnow()`. Nunca `DELETE FROM`.
- **Validación:** Pydantic v2 en schemas. SQLModel para modelos. EmailStr para emails.
- **Contraseñas:** bcrypt cost ≥ 12. NUNCA plaintext. Respuesta de login ambigua (anti-enumeración).
- **Errores:** `HTTPException` con formato RFC 7807. Codes: `AUTH_001`, `STOCK_001`, etc.
- **Paginación:** Todos los list endpoints con skip/limit. Response con total/page/pages.
- **Nombres:** Español para entidades de dominio (`Pedido`, `DetallePedido`), inglés para infra (`BaseRepository`, `UnitOfWork`).
- **Boolean filters en SQLAlchemy:** `.is_(True)`, NUNCA `== True`.
- **Eager loading:** `selectinload`/`joinedload` para evitar N+1.
- **Race conditions:** `SELECT FOR UPDATE` (`.with_for_update()`) en operaciones de stock.

### Frontend — Convenciones React/TypeScript

- **Zustand — NUNCA destructurar del store:**
  ```typescript
  // PROHIBIDO: const { items } = useStore()
  // CORRECTO:  const items = useStore(selectItems)
  ```
- **useShallow obligatorio** para selectors que retornan objetos/arrays filtrados.
- **EMPTY_ARRAY constante** para fallbacks nullable (evitar `?? []` inline).
- **Persist con versioning** en stores que persisten. Migration con tipo `unknown`.
- **Forms con useActionState** (React 19 pattern). NUNCA `useState` + `handleSubmit` manual.
- **Admin CRUDs:** Hook trio → `useFormModal`, `useConfirmDialog`, `usePagination`.
- **TanStack Query:** Toda data del servidor. Custom hooks por dominio (`useProductos`, `usePedidos`).
- **Axios interceptor:** Auto-attach Bearer token. 401 → refresh transparente.
- **Componentes:** Pages son thin (layout + compose features). Features son autocontenidas.
- **Lazy loading:** Todas las pages con `React.lazy()` + `Suspense`.

---

## 10. Skills (Auto-load)

Cuando detectes cualquiera de estos contextos, cargá el skill correspondiente ANTES de escribir código:

| Contexto | Skill |
|----------|-------|
| Crear/modificar endpoint FastAPI o domain service | `fastapi-domain-service` |
| Revisar código FastAPI existente | `fastapi-code-review` |
| Crear/modificar store Zustand o consumir en componente | `zustand-store-pattern` |
| Crear/refactorizar formularios React | `react19-form-pattern` |
| Crear página CRUD admin (list + create/edit/delete) | `admin-crud-page` |
| Conectar componente a WebSocket/eventos real-time | `ws-frontend-subscription` |
| Diseñar sistema WebSocket con Redis/scaling | `websocket-engineer` |
| Optimizar performance React (re-renders, bundles) | `react-performance-patterns` |
| Diseñar arquitectura, capas, boundaries | `clean-architecture` |
| Agregar help content a páginas | `help-system-content` |
| Diseñar interfaces/dashboards | `interface-design` |
| Redis: caching, rate limiting, queues | `redis-best-practices` |

Cargar skills ANTES de escribir código. Aplicar TODOS los patrones. Múltiples skills pueden aplicarse simultáneamente.

---

## 11. Delivery Checklist (Academic — CE-01 to CE-14)

| ID | Criterio | Verificación |
|----|----------|-------------|
| CE-01 | Repo GitHub público | Link funcional |
| CE-02 | README con setup | Instrucciones claras |
| CE-03 | `.env.example` completo | Variables MP documentadas |
| CE-04 | `alembic upgrade head` sin errores | Migraciones ok |
| CE-05 | `python -m app.db.seed` funciona | Datos iniciales cargados |
| CE-06 | `npm install + npm run dev` sin errores | Frontend levanta |
| CE-07 | `pip install + uvicorn` sin errores | Backend levanta |
| CE-08 | Swagger UI con todos los endpoints | `/docs` documentado |
| CE-09 | Pago sandbox MP end-to-end | Tarjeta de prueba funciona |
| CE-10 | UoW correcto | Ningún `session.commit()` en services |
| CE-11 | 4 Zustand stores | Tipados, con persist correcto |
| CE-12 | 10+ screenshots | Pantallas distintas |
| CE-13 | Video 5-10 min | Demo completa |
| CE-14 | Repo público verificado | Sesión cerrada |

**Penalización:** -30% si no corre localmente siguiendo README.
**Bonus:** +10pts tests (pytest, cobertura > 60%) | +10pts deploy funcional.

---

## 12. SDD — Mapa de Dependencias de Implementación

> DAG (Directed Acyclic Graph) de 31 tareas en 9 niveles.
> Referencia completa con diagramas: [`knowledge-base/12_mapa_dependencias.md`](knowledge-base/12_mapa_dependencias.md)

### 12.1 Resumen Ejecutivo

| Métrica | Valor |
|---------|-------|
| Tareas totales | 31 |
| Niveles de dependencia | 9 (Nivel 0–8) |
| Camino crítico | 15 tareas |
| Sprints estimados | 8 |
| Épicas cubiertas | 19 (EPIC 00–18) |
| Historias de usuario | 77 |

### 12.2 Camino Crítico

```
T0.1 → T0.2 → T0.3 → T0.6 → T1.1 → T2.1/T2.2 → T3.1 → T3.2 → T4.1 → T5.1 → T5.2 → T6.2 → T6.1 → T6.3 → T7.1
```

### 12.3 Detalle Completo de Tareas

> **TODAS las 31 tareas (T0.1–T8.3) están COMPLETADAS.**
> Detalle por nivel, dependencias, anti-patrones y paralelismo: [`knowledge-base/12_mapa_dependencias.md`](knowledge-base/12_mapa_dependencias.md)
> Changes archivados con proposal/design/tasks: `openspec/changes/sprint-{0..8}-*/`

### 12.4 Migraciones Alembic — Orden de FK

12 migraciones en `backend/alembic/versions/`, respetando cadena de FK:

```
M1: Rol, EstadoPedido, FormaPago → M2: Usuario → M3: UsuarioRol, RefreshToken →
M4: DireccionEntrega → M5: Categoria → M6: Ingrediente → M7: Producto →
M8: ProductoCategoria, ProductoIngrediente → M9: Pedido → M10: DetallePedido →
M11: HistorialEstadoPedido → M12: Pago
```

---

## 13. SDD Workflow (OPSX)

Para nuevas features o cambios, seguir el flujo OPSX:

```
/opsx:explore → /opsx:propose → /opsx:apply → /opsx:archive
```

**Reglas:**
1. **Spec primero, código después.** No se escribe código sin un change con proposal+tasks.
2. **Knowledge base es la verdad.** Si hay conflicto entre código y spec, la spec gana.
3. **Verificar antes de archivar.** Cada change debe verificarse (`/opsx:verify`).

---

## 14. Reglas para el Agente

### Comportamiento General

- NUNCA adivinar estado de artefactos — siempre verificar con `openspec status`.
- NUNCA crear estructura `openspec/` manualmente — usar el CLI.
- NUNCA escribir código sin haber leído las specs relevantes de `/knowledge-base/`.
- NUNCA duplicar lógica de skills — cargar el skill y dejar que guíe.
- Si un nombre de change es ambiguo → `openspec list --json` y preguntar al usuario.

### Antes de Implementar Cualquier Tarea

1. Verificar que las dependencias (columna "Depende de" en sección 12) están completas.
2. Leer las reglas de negocio relevantes en `05_reglas_de_negocio.md`.
3. Leer el flujo correspondiente en `07_flujos_principales.md`.
4. Cargar los skills que apliquen (sección 10).
5. Implementar siguiendo las convenciones (sección 9).

### Al Terminar una Tarea

1. Verificar que cumple los criterios de entrega relevantes (sección 11).
2. Marcar la tarea como completada en el change.
3. Si es la última tarea del sprint → verificar + archivar el change.

---

## 15. Current Status & Remaining Work

### Implementation: COMPLETE
All 31 tasks (T0.1–T8.3) across 9 sprints are implemented. Backend (8 modules, 12 migrations), Frontend (60+ components, 4 stores, full routing), Docker (dev + prod).

### Not Yet Implemented

| Item | Priority | Notes |
|------|----------|-------|
| **Tests (pytest)** | Bonus +10pts | No test files exist. Target >60% coverage for bonus. |
| **CI/CD (GitHub Actions)** | Optional | No workflows configured. |
| **Deploy funcional** | Bonus +10pts | Docker prod ready, no cloud deploy yet. |
| **10+ Screenshots** | CE-12 | Needed for delivery. |
| **Video demo 5-10 min** | CE-13 | Needed for delivery. |

### Admin Credentials (Sandbox)
- **Email:** admin@foodstore.com
- **Password:** Admin1234!
