# 12 — Mapa de Dependencias de Implementación

> Documento generado por análisis arquitectónico completo de la knowledge base (01–11).
> Define el **orden óptimo de implementación** respetando dependencias técnicas duras.

---

## Principio Rector

**Ninguna tarea debe implementarse si sus dependencias no están completas.**

Las dependencias son de tres tipos:
1. **Dependencia de código** — el módulo necesita que exista otro módulo para compilar/funcionar
2. **Dependencia de datos** — el módulo necesita datos previos (seed, migraciones) en la BD
3. **Dependencia de integración** — el módulo necesita la interfaz (API/store/hook) de otro módulo

---

## Diagrama de Dependencias (Grafo Acíclico Dirigido — DAG)

```
                     ┌──────────────────────────────────────────────────────────────────┐
                     │                      NIVEL 0 — CIMIENTOS                        │
                     │                                                                  │
  ┌──────────────────┼─────────────────────┬─────────────────────┬─────────────────────┐
  │                  │                     │                     │                     │
  ▼                  ▼                     ▼                     ▼                     ▼
┌─────────┐  ┌──────────────┐  ┌────────────────┐  ┌──────────────┐  ┌──────────────────┐
│ T0.1    │  │ T0.2         │  │ T0.3           │  │ T0.4         │  │ T0.5             │
│ Docker  │  │ Backend Core │  │ Base de Datos  │  │ Frontend     │  │ Error Handling   │
│ Compose │  │ (FastAPI +   │  │ (PostgreSQL +  │  │ Core (Vite + │  │ RFC 7807 backend │
│ + .env  │  │ config +     │  │ Alembic +      │  │ React + TS + │  │ + toast frontend │
│         │  │ CORS + main) │  │ engine + seed) │  │ Tailwind)    │  │                  │
└────┬────┘  └──────┬───────┘  └───────┬────────┘  └──────┬───────┘  └────────┬─────────┘
     │              │                  │                   │                   │
     │              ▼                  ▼                   │                   │
     │       ┌──────────────────────────────┐              │                   │
     │       │ T0.6 — Patrones Base Backend │              │                   │
     │       │ BaseRepository[T] + UoW +    │◄─────────────┼───────────────────┘
     │       │ dependencies.py              │              │
     │       └──────────┬───────────────────┘              │
     │                  │                                  │
     │                  │                   ┌──────────────┤
     │                  │                   │              │
     │                  │                   ▼              ▼
     │                  │           ┌──────────────┐  ┌─────────────────┐
     │                  │           │ T0.7         │  │ T0.8            │
     │                  │           │ 4 Stores     │  │ Axios instance  │
     │                  │           │ Zustand +    │  │ + interceptores │
     │                  │           │ persist      │  │ (JWT + refresh) │
     │                  │           └──────┬───────┘  └────────┬────────┘
     │                  │                  │                   │
     └──────────────────┼──────────────────┼───────────────────┘
                        │                  │
═══════════════════════════════════════════════════════════════════════
                     │                  NIVEL 1 — AUTENTICACIÓN                        │
═══════════════════════════════════════════════════════════════════════

                        │                  │
                        ▼                  │
            ┌───────────────────────┐      │
            │ T1.1 — Auth Backend   │      │
            │ model: RefreshToken   │      │
            │ schemas: Login/Reg    │      │
            │ repo + service        │      │
            │ router: /auth/*       │      │
            │ rate limiting (5/15m) │      │
            └───────────┬──────────┘      │
                        │                  │
                        ▼                  ▼
            ┌───────────────────────────────────┐
            │ T1.2 — Auth Frontend              │
            │ LoginForm + RegisterForm          │
            │ useAuth hooks (TanStack Query)    │
            │ authStore integration             │
            │ Axios interceptor wiring          │
            └───────────┬──────────────────────┘
                        │
                        ▼
            ┌───────────────────────────────────┐
            │ T1.3 — Navegación + Guards        │
            │ ProtectedRoute HOC                │
            │ Menú adaptado por rol             │
            │ Router config con lazy loading    │
            └───────────┬──────────────────────┘
                        │
═══════════════════════════════════════════════════════════════════════
                     │               NIVEL 2 — CATÁLOGO BASE                           │
═══════════════════════════════════════════════════════════════════════
                        │
          ┌─────────────┼─────────────────────┐
          │             │                     │
          ▼             ▼                     ▼
┌──────────────┐ ┌──────────────┐   ┌─────────────────┐
│ T2.1         │ │ T2.2         │   │ T2.3            │
│ Categorías   │ │ Ingredientes │   │ Perfil Cliente  │
│ Backend      │ │ Backend      │   │ Backend + Front │
│ CRUD + CTE   │ │ CRUD +       │   │ ver/editar/pwd  │
│ jerárquico   │ │ es_alergeno  │   │ (independiente  │
│              │ │              │   │ del catálogo)   │
└──────┬───────┘ └──────┬───────┘   └─────────────────┘
       │                │
       ▼                ▼
┌──────────────────────────────────────────────┐
│ T2.4 — Categorías + Ingredientes Frontend    │
│ (admin: CRUDs, público: árbol categorías)    │
└──────────────────────┬───────────────────────┘
                       │
═══════════════════════════════════════════════════════════════════════
                    │              NIVEL 3 — PRODUCTOS                                 │
═══════════════════════════════════════════════════════════════════════
                       │
                       ▼
            ┌───────────────────────────────┐
            │ T3.1 — Productos Backend      │
            │ model + schemas + repo + svc  │
            │ CRUD + stock atómico          │
            │ M2M: ProductoCategoria        │
            │ M2M: ProductoIngrediente      │
            │ Endpoint público: filtros,    │
            │ paginación, alérgenos         │
            └───────────┬──────────────────┘
                        │
                        ▼
            ┌───────────────────────────────┐
            │ T3.2 — Catálogo Frontend      │
            │ CatalogoPage + CatalogoGrid   │
            │ Filtros por categoría/nombre  │
            │ ProductoDetail (ingredientes, │
            │ alérgenos, stock indicator)   │
            │ useProductos hooks            │
            └───────────┬──────────────────┘
                        │
                        ▼
            ┌───────────────────────────────┐
            │ T3.3 — Admin Catálogo         │
            │ CRUD productos (admin/stock)  │
            │ StockTable + edición          │
            │ Asociar categorías/ingredientes│
            └───────────┬──────────────────┘
                        │
═══════════════════════════════════════════════════════════════════════
                    │            NIVEL 4 — CARRITO + DIRECCIONES                       │
═══════════════════════════════════════════════════════════════════════
                        │
          ┌─────────────┼──────────────────┐
          │             │                  │
          ▼             │                  ▼
┌──────────────────┐    │     ┌──────────────────────────┐
│ T4.1 — Carrito   │    │     │ T4.2 — Direcciones       │
│ Frontend ONLY    │    │     │ Backend: CRUD +           │
│ cartStore logic  │    │     │ predeterminada atómica    │
│ addItem (acumula)│    │     │ Frontend: CRUD + select   │
│ personalización  │    │     │ ownership por JWT         │
│ CartDrawer UI    │    │     │                           │
│ persist localStorage│ │     └──────────┬───────────────┘
└──────────┬───────┘    │                │
           │            │                │
           └────────────┼────────────────┘
                        │
═══════════════════════════════════════════════════════════════════════
                    │            NIVEL 5 — PEDIDOS                                     │
═══════════════════════════════════════════════════════════════════════
                        │
                        ▼
            ┌───────────────────────────────────┐
            │ T5.1 — Validaciones Pre-Checkout  │
            │ Verificar stock en tiempo real     │
            │ Verificar precios actualizados     │
            │ Notificar cambios al usuario       │
            └───────────┬──────────────────────┘
                        │
                        ▼
            ┌───────────────────────────────────┐
            │ T5.2 — Crear Pedido Backend       │
            │ UoW atómico (Flujo 3 completo)    │
            │ SELECT FOR UPDATE (stock)         │
            │ Snapshots: precio + dirección      │
            │ HistorialEstadoPedido (PENDIENTE)  │
            │ Decrementar stock (NO — solo al    │
            │ confirmar pago, ver T6.2)          │
            └───────────┬──────────────────────┘
                        │
                        ▼
            ┌───────────────────────────────────┐
            │ T5.3 — Checkout Frontend          │
            │ CheckoutPage + CheckoutForm       │
            │ Selección dirección/forma pago     │
            │ Resumen final                      │
            │ Confirmación de pedido creado       │
            │ Vaciar carrito post-éxito           │
            └───────────┬──────────────────────┘
                        │
═══════════════════════════════════════════════════════════════════════
                    │           NIVEL 6 — PAGOS + FSM                                  │
═══════════════════════════════════════════════════════════════════════
                        │
          ┌─────────────┼──────────────────┐
          ▼                                ▼
┌─────────────────────────┐  ┌──────────────────────────────┐
│ T6.1 — Pagos Backend    │  │ T6.2 — FSM Backend           │
│ model Pago + schemas    │  │ Mapa transiciones válidas    │
│ Integración MP SDK      │  │ avanzar_estado() service     │
│ idempotency_key UUID    │  │ PENDIENTE→CONFIRMADO (auto)  │
│ Webhook IPN endpoint    │  │ Decrementar stock atómico    │
│ Verificar vs API MP     │  │ Cancelar + restaurar stock   │
│                         │  │ HistorialEstadoPedido INSERT │
│ IMPORTANTE: El webhook  │  │                              │
│ llama al FSM para la    │──│ T6.1 DEPENDE de T6.2        │
│ transición automática   │  │ (webhook dispara FSM)        │
└─────────┬───────────────┘  └──────────────┬───────────────┘
          │                                 │
          ▼                                 ▼
┌─────────────────────────────────────────────────────────┐
│ T6.3 — Pagos + FSM Frontend                             │
│ CardPayment (SDK @mercadopago/sdk-react)                │
│ paymentStore integration                                │
│ Feedback de pago (aprobado/rechazado/pendiente)         │
│ GestionPedidos (admin): avanzar estado, cancelar        │
│ PedidosList + PedidoDetail con HistorialTimeline        │
│ Polling estado de pago (refetchInterval)                │
└─────────────────────────────┬───────────────────────────┘
                              │
═══════════════════════════════════════════════════════════════════════
                    │        NIVEL 7 — VISUALIZACIÓN + UX                              │
═══════════════════════════════════════════════════════════════════════
                              │
                ┌─────────────┼─────────────────────┐
                ▼             │                     ▼
   ┌──────────────────┐       │        ┌───────────────────────────┐
   │ T7.1 — Mis       │       │        │ T7.2 — Feedback UX        │
   │ Pedidos (Cliente) │       │        │ Confirmación post-pedido  │
   │ Listado paginado  │       │        │ Retorno de MP con resultado│
   │ Filtro por estado │       │        │ Toast notifications       │
   │ Detalle con snaps │       │        │                           │
   └──────────────────┘       │        └───────────────────────────┘
                              │
═══════════════════════════════════════════════════════════════════════
                    │         NIVEL 8 — ADMINISTRACIÓN                                 │
═══════════════════════════════════════════════════════════════════════
                              │
          ┌───────────────────┼───────────────────────────┐
          ▼                   ▼                           ▼
┌──────────────────┐ ┌──────────────────┐  ┌──────────────────────┐
│ T8.1 — Admin     │ │ T8.2 — Dashboard │  │ T8.3 — Config        │
│ Usuarios         │ │ Métricas (KPIs)  │  │ Sistema              │
│ CRUD + roles     │ │ Ventas por período│  │ Tabla key-value      │
│ Activar/Desact   │ │ Top productos    │  │ Parámetros operativos│
│ Invalidar tokens │ │ Pedidos por estado│  │                      │
└──────────────────┘ │ recharts         │  └──────────────────────┘
                     └──────────────────┘
```

---

## Tabla de Dependencias Explícitas

### NIVEL 0 — Cimientos (Sprint 0)

| ID | Tarea | Depende de | Épica | Entregable |
|----|-------|------------|-------|------------|
| **T0.1** | Docker Compose + .env + .gitignore | — (raíz) | EPIC 00 | `docker-compose.yml`, `docker-compose.prod.yml`, Dockerfiles, `.env.example` |
| **T0.2** | Backend Core: FastAPI app, config (pydantic-settings), CORS, `main.py` | T0.1 | EPIC 00 | `app/main.py`, `app/core/config.py` |
| **T0.3** | Base de Datos: engine async, `database.py`, Alembic init, seed script estructura | T0.2 | EPIC 00 | `app/core/database.py`, `alembic/`, `app/db/seed.py` (vacío) |
| **T0.4** | Frontend Core: Vite + React + TS + Tailwind, router base, providers | T0.1 | EPIC 00 | `src/app/`, tipos base, páginas vacías |
| **T0.5** | Error Handling: RFC 7807 backend + toast frontend | T0.2, T0.4 | EPIC 00 | Exception handlers, error schemas, toast component |
| **T0.6** | Patrones Base: `BaseRepository[T]`, `UnitOfWork`, `dependencies.py` (`get_current_user`, `require_role`) | T0.3 | EPIC 00 | `app/core/uow.py`, `app/dependencies.py`, base repository |
| **T0.7** | 4 Stores Zustand: auth (persist), cart (persist), payment, ui | T0.4 | EPIC 00 | `src/shared/stores/*.ts` |
| **T0.8** | Axios Instance + interceptores: Bearer token, refresh 401 | T0.4, T0.7 | EPIC 00 | `src/shared/api/axios.ts` |

**Subtotal Nivel 0: 8 tareas — ~2 semanas (Sprint 0)**

### NIVEL 1 — Autenticación (Sprint 1)

| ID | Tarea | Depende de | Épica | Entregable |
|----|-------|------------|-------|------------|
| **T1.1** | Auth Backend: modelo RefreshToken, schemas, repo, service (register, login, refresh, logout), router, rate limiting (slowapi), RBAC middleware | T0.6 | EPIC 01 | `app/modules/auth/*` |
| **T1.2** | Auth Frontend: LoginForm, RegisterForm, useAuth hooks, authStore wiring, axios interceptor integration | T0.7, T0.8, T1.1 | EPIC 01 + 02 | `src/features/auth/*`, `src/hooks/useAuth.ts` |
| **T1.3** | Navegación + Guards: ProtectedRoute HOC, menú por rol, router con lazy loading | T1.2 | EPIC 02 | `src/app/router.tsx`, `src/features/auth/ProtectedRoute.tsx` |

**Subtotal Nivel 1: 3 tareas — ~1.5 semanas**

### NIVEL 2 — Catálogo Base (Sprint 2)

| ID | Tarea | Depende de | Épica | Entregable |
|----|-------|------------|-------|------------|
| **T2.1** | Categorías Backend: modelo, CTE recursivo, CRUD, validación anti-ciclos, soft delete (no si tiene productos) | T0.6, T1.1 (para auth en endpoints admin) | EPIC 03 | `app/modules/categorias/*` |
| **T2.2** | Ingredientes Backend: modelo, CRUD, filtro `es_alergeno`, soft delete | T0.6, T1.1 | EPIC 04 | `app/modules/ingredientes/*` (nuevo módulo) |
| **T2.3** | Perfil Cliente Backend + Frontend: ver perfil, editar nombre/tel, cambiar contraseña + invalidar refresh tokens | T1.1, T1.2 | EPIC 06 | `app/modules/usuarios/*`, `src/features/auth/ProfileForm` |
| **T2.4** | Categorías + Ingredientes Frontend: CRUDs admin, árbol categorías público | T1.3, T2.1, T2.2 | EPIC 03 + 04 | `src/features/admin/CategoriasCRUD`, `src/features/admin/IngredientesCRUD` |

**Subtotal Nivel 2: 4 tareas — ~1.5 semanas**

> ⚠️ **T2.3 (Perfil) es INDEPENDIENTE del catálogo** — puede desarrollarse en paralelo con T2.1 y T2.2.

### NIVEL 3 — Productos (Sprint 3)

| ID | Tarea | Depende de | Épica | Entregable |
|----|-------|------------|-------|------------|
| **T3.1** | Productos Backend: modelo, M2M con categorías e ingredientes, CRUD, stock atómico, endpoint público con filtros y paginación, filtro por alérgenos | T2.1, T2.2 | EPIC 05 | `app/modules/productos/*` |
| **T3.2** | Catálogo Frontend: CatalogoPage, CatalogoGrid, ProductoDetail, filtros, hooks useProductos | T1.3, T3.1 | EPIC 05 | `src/pages/CatalogoPage`, `src/features/store/CatalogoGrid`, `src/hooks/useProductos` |
| **T3.3** | Admin Catálogo Frontend: CRUD productos, StockTable, asociación categorías/ingredientes | T2.4, T3.1 | EPIC 05 + 16 | `src/features/admin/ProductosCRUD`, `src/features/admin/StockTable` |

**Subtotal Nivel 3: 3 tareas — ~1.5 semanas**

### NIVEL 4 — Carrito + Direcciones (Sprint 4)

| ID | Tarea | Depende de | Épica | Entregable |
|----|-------|------------|-------|------------|
| **T4.1** | Carrito Frontend: cartStore lógica completa, addItem (acumula), personalización (excluir ingredientes), CartDrawer, resumen, vaciar con modal | T3.2 (necesita ProductoDetail para agregar) | EPIC 08 | `src/features/store/CartDrawer`, cartStore completo |
| **T4.2** | Direcciones Backend + Frontend: CRUD completo, predeterminada atómica, ownership JWT, UI selección | T1.1, T1.2 | EPIC 07 | `app/modules/direcciones/*`, `src/features/auth/DireccionesManager` |

**Subtotal Nivel 4: 2 tareas — ~1 semana**

> ⚠️ **T4.2 (Direcciones) es INDEPENDIENTE del carrito** — puede desarrollarse en paralelo con T4.1 o incluso antes (desde Nivel 2).

### NIVEL 5 — Pedidos (Sprint 5)

| ID | Tarea | Depende de | Épica | Entregable |
|----|-------|------------|-------|------------|
| **T5.1** | Validaciones Pre-Checkout: verificar stock y precios antes de crear pedido, notificar cambios | T3.1, T4.1 | EPIC 09 | Endpoint de validación, hook useValidateCart |
| **T5.2** | Crear Pedido Backend: UoW atómico, SELECT FOR UPDATE, snapshots (precio + dirección), HistorialEstadoPedido (PENDIENTE), modelos Pedido + DetallePedido + HistorialEstadoPedido + EstadoPedido + FormaPago, seed de estados y formas de pago | T0.6, T4.2, T5.1 | EPIC 10 | `app/modules/pedidos/*`, seed actualizado |
| **T5.3** | Checkout Frontend: CheckoutPage, selección dirección/pago, resumen, confirmación, vaciar carrito | T4.1, T4.2, T5.2 | EPIC 10 + 14 (parcial) | `src/pages/CheckoutPage`, `src/features/store/CheckoutForm` |

**Subtotal Nivel 5: 3 tareas — ~2 semanas**

### NIVEL 6 — Pagos + FSM (Sprint 6)

| ID | Tarea | Depende de | Épica | Entregable |
|----|-------|------------|-------|------------|
| **T6.2** | FSM Backend: mapa de transiciones, service `avanzar_estado()`, PENDIENTE→CONFIRMADO (automático por pago), decrementar stock atómico, cancelar + restaurar stock, HistorialEstadoPedido append-only, validación de actor por rol | T5.2 | EPIC 12 | FSM service, transition map, stock management |
| **T6.1** | Pagos Backend: modelo Pago, integración MercadoPago SDK, `idempotency_key`, webhook IPN, verificar contra API MP, disparar FSM (PENDIENTE→CONFIRMADO si approved) | T5.2, **T6.2** | EPIC 11 | `app/modules/pagos/*`, webhook endpoint |
| **T6.3** | Pagos + FSM Frontend: CardPayment (SDK MP React), paymentStore, feedback pago, GestionPedidos (admin avanza estado), polling estado pago | T6.1, T6.2, T1.3 | EPIC 11 + 12 + 14 | `src/features/store/CardPayment`, `src/features/admin/GestionPedidos` |

**Subtotal Nivel 6: 3 tareas — ~2 semanas**

> ⚠️ **T6.2 (FSM) ANTES que T6.1 (Pagos)** — el webhook de pagos necesita invocar la FSM para hacer la transición automática PENDIENTE→CONFIRMADO. Es un error común implementar pagos sin la FSM lista.

### NIVEL 7 — Visualización + UX (Sprint 7)

| ID | Tarea | Depende de | Épica | Entregable |
|----|-------|------------|-------|------------|
| **T7.1** | Mis Pedidos (Cliente): listado paginado, filtro por estado, detalle con snapshots, historial timeline | T6.3 | EPIC 13 | `src/pages/MisPedidosPage`, `src/features/pedidos/*`, `src/hooks/usePedidos` |
| **T7.2** | Feedback UX: confirmación post-pedido, retorno de MP (success/failure/pending), mejoras de toast | T6.3 | EPIC 14 | Pantallas de feedback, integración con paymentStore |

**Subtotal Nivel 7: 2 tareas — ~1 semana**

### NIVEL 8 — Administración (Sprint 8)

| ID | Tarea | Depende de | Épica | Entregable |
|----|-------|------------|-------|------------|
| **T8.1** | Admin Usuarios: listar, editar roles, activar/desactivar, invalidar refresh tokens | T1.1, T1.3 | EPIC 15 | `src/features/admin/UsuariosCRUD`, backend endpoints |
| **T8.2** | Dashboard Métricas: KPIs (total ventas, pedidos por estado, usuarios, top productos), gráficos recharts | T6.2, T3.1 (necesita datos de pedidos y productos) | EPIC 17 | `src/pages/admin/DashboardPage`, endpoints de métricas |
| **T8.3** | Config Sistema: tabla key-value, parámetros operativos | T0.6, T1.1 | EPIC 18 | Tabla config, CRUD admin |

**Subtotal Nivel 8: 3 tareas — ~1.5 semanas**

> ⚠️ **T8.1 y T8.3 son INDEPENDIENTES** del resto del Nivel 8 — pueden desarrollarse desde que el Nivel 1 esté completo.

---

## Camino Crítico (Critical Path)

El **camino más largo** que determina la duración mínima del proyecto:

```
T0.1 → T0.2 → T0.3 → T0.6 → T1.1 → T2.1/T2.2 → T3.1 → T3.2 → T4.1 → T5.1 → T5.2 → T6.2 → T6.1 → T6.3 → T7.1
  │                      │                                                   ▲                              │
  └→ T0.4 → T0.7 → T0.8 ┘                                            T4.2──┘                        T7.2──┘
```

**Duración estimada del camino crítico: ~13 semanas (8 sprints)**

---

## Tareas Paralelas por Sprint

Hay tareas que **NO están en el camino crítico** y pueden ejecutarse en paralelo:

| Sprint | Camino Crítico | En Paralelo |
|--------|---------------|-------------|
| **Sprint 0** | T0.1 → T0.2 → T0.3 → T0.6 | T0.4 → T0.7 → T0.8 (frontend), T0.5 (errores) |
| **Sprint 1** | T1.1 → T1.2 → T1.3 | — (secuencial) |
| **Sprint 2** | T2.1, T2.2 | **T2.3** (perfil), T2.4 (cuando T2.1+T2.2 terminen) |
| **Sprint 3** | T3.1 → T3.2 | **T3.3** (admin catálogo, cuando T3.1 termine) |
| **Sprint 4** | T4.1 | **T4.2** (direcciones — independiente) |
| **Sprint 5** | T5.1 → T5.2 → T5.3 | — (secuencial, alta complejidad) |
| **Sprint 6** | T6.2 → T6.1 → T6.3 | — (dependencias duras) |
| **Sprint 7** | T7.1 | **T7.2** (feedback), **T8.1** (admin usuarios), **T8.3** (config) |
| **Sprint 8** | T8.2 (dashboard) | T8.1, T8.3 (si no se hicieron en Sprint 7) |

---

## Oportunidades de Paralelismo (Developer A + Developer B)

Si hay **dos desarrolladores** (o se quiere maximizar velocidad):

```
Developer A (Backend-first)          Developer B (Frontend-first)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Sprint 0: T0.1, T0.2, T0.3, T0.6    Sprint 0: T0.4, T0.5(front), T0.7, T0.8
Sprint 1: T1.1                       Sprint 1: T1.2, T1.3 (cuando T1.1 esté)
Sprint 2: T2.1, T2.2                 Sprint 2: T2.3, T2.4
Sprint 3: T3.1                       Sprint 3: T3.2, T3.3, T4.1 (cuando T3.1 esté)
Sprint 4: T4.2, T5.1                 Sprint 4: T4.1 (terminar), T5.3 (empezar UI)
Sprint 5: T5.2, T6.2                 Sprint 5: T5.3 (completar)
Sprint 6: T6.1                       Sprint 6: T6.3
Sprint 7: T8.1, T8.2 (endpoints)    Sprint 7: T7.1, T7.2, T8.2 (gráficos)
Sprint 8: T8.3, testing, cleanup     Sprint 8: T8.3 (front), screenshots, video
```

---

## Anti-Patrones a Evitar

| # | Anti-Patrón | Por Qué es un Error | Tarea Correcta Primero |
|---|------------|---------------------|----------------------|
| 1 | Implementar pagos sin FSM | El webhook NECESITA la FSM para hacer PENDIENTE→CONFIRMADO | T6.2 antes de T6.1 |
| 2 | Hacer productos sin categorías ni ingredientes | M2M rompe si no existen las tablas referenciadas | T2.1 + T2.2 antes de T3.1 |
| 3 | Hacer checkout sin direcciones | El pedido necesita `direccion_id` FK | T4.2 antes de T5.2 |
| 4 | Hacer auth frontend sin stores Zustand | authStore no existe, interceptor no puede obtener token | T0.7 antes de T1.2 |
| 5 | Hacer carrito sin catálogo frontend | No hay productos para agregar al carrito | T3.2 antes de T4.1 |
| 6 | Hacer dashboard sin datos de pedidos | Las queries de métricas necesitan la tabla Pedido con datos | T6.2 antes de T8.2 |
| 7 | Hacer seed parcial (sin estados/formas de pago) | La FSM y checkout fallan sin datos catálogo | Seed completo en T0.3 |

---

## Seed Data — Orden de Carga

El seed script debe respetar este orden (dependencias de FK):

```
1. Rol (ADMIN, STOCK, PEDIDOS, CLIENT)          — Sin dependencias
2. EstadoPedido (6 estados)                       — Sin dependencias
3. FormaPago (MERCADOPAGO, EFECTIVO, TRANSFERENCIA) — Sin dependencias
4. Usuario admin (admin@foodstore.com)            — Depende de: Rol
5. UsuarioRol (admin → ADMIN)                     — Depende de: Usuario + Rol
```

---

## Migraciones Alembic — Orden de Tablas

Las migraciones deben crear tablas en este orden para respetar FK:

```
Migración 1: Rol, EstadoPedido, FormaPago (catálogos sin FK)
Migración 2: Usuario (sin FK externas)
Migración 3: UsuarioRol (FK → Usuario + Rol), RefreshToken (FK → Usuario)
Migración 4: DireccionEntrega (FK → Usuario)
Migración 5: Categoria (self-ref FK)
Migración 6: Ingrediente (sin FK)
Migración 7: Producto (sin FK a catálogo — los M2M van aparte)
Migración 8: ProductoCategoria (FK → Producto + Categoria), ProductoIngrediente (FK → Producto + Ingrediente)
Migración 9: Pedido (FK → Usuario + EstadoPedido + FormaPago + DireccionEntrega)
Migración 10: DetallePedido (FK → Pedido + Producto)
Migración 11: HistorialEstadoPedido (FK → Pedido + EstadoPedido + Usuario)
Migración 12: Pago (FK → Pedido)
```

> **NOTA:** Alembic autogenerate puede crear todas en una sola migración si los modelos están bien definidos. El orden de tablas dentro de la migración es gestionado automáticamente por SQLAlchemy. Este listado es para referencia conceptual.

---

## Checklist de Entrega vs Tareas

| Criterio | Tarea que lo cumple |
|----------|-------------------|
| CE-01 Repo GitHub público | T0.1 (setup inicial) |
| CE-02 README con setup | T0.1 |
| CE-03 `.env.example` | T0.1 |
| CE-04 `alembic upgrade head` | T0.3 |
| CE-05 `seed` funciona | T0.3 + T5.2 (seed completo) |
| CE-06 `npm install + dev` | T0.4 |
| CE-07 `pip install + uvicorn` | T0.2 |
| CE-08 Swagger con endpoints | Progresivo (T1.1 → T6.1) |
| CE-09 Pago sandbox E2E | T6.1 + T6.3 |
| CE-10 UoW correcto | T0.6 + T5.2 |
| CE-11 4 Zustand stores | T0.7 |
| CE-12 10+ screenshots | T7.1 (todas las pantallas listas) |
| CE-13 Video 5-10 min | Post T8.x (todo listo) |
| CE-14 Repo público verificado | Final |

---

## Resumen Ejecutivo

| Métrica | Valor |
|---------|-------|
| **Tareas totales** | 31 |
| **Niveles de dependencia** | 9 (0–8) |
| **Camino crítico** | 15 tareas |
| **Sprints estimados** | 8 |
| **Épicas cubiertas** | 19 (EPIC 00–18) |
| **Historias de usuario** | 77 |
| **Máximo paralelismo** | 3 tareas simultáneas (Sprint 0, Sprint 2) |

---

## Referencias Cruzadas

- → [06_funcionalidades.md](06_funcionalidades.md) — Historias de usuario por épica
- → [07_flujos_principales.md](07_flujos_principales.md) — Flujos técnicos detallados
- → [08_arquitectura_propuesta.md](08_arquitectura_propuesta.md) — Patrones de diseño aplicados
- → [05_reglas_de_negocio.md](05_reglas_de_negocio.md) — Reglas que cada tarea implementa
- → [11_docker.md](11_docker.md) — Infraestructura Docker

---

*Documento generado el 2026-04-02 como parte de la base de conocimiento de Food Store v5.0.*
