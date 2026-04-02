## Context

Food Store es un proyecto greenfield — no existe código fuente. La especificación v5.0 está completa en `/knowledge-base/` (12 documentos, 77 historias de usuario, 19 épicas). Este change crea los cimientos sobre los que se construirá todo: infraestructura Docker, scaffolding backend/frontend, base de datos, patrones core y estado del cliente.

Restricciones:
- Stack fijo: FastAPI + SQLModel + PostgreSQL (backend), React 18 + TS + Vite + Tailwind (frontend)
- Arquitectura backend: Layered Feature-First (Router → Service → UoW → Repository → Model)
- Arquitectura frontend: Feature-Sliced Design (Pages → Features → Hooks → Stores → API → Types)
- Separación de estado: Zustand = cliente, TanStack Query = servidor. NUNCA mezclar.
- Todo corre en Docker para dev y prod.
- Proyecto académico (TPI Programación 4, TUP) con checklist de entrega estricto.

## Goals / Non-Goals

**Goals:**
- Docker Compose funcional con 3 servicios (db, backend, frontend) + health checks + hot-reload
- Backend FastAPI arrancando con Swagger en `/docs`, config vía pydantic-settings, CORS configurado
- PostgreSQL con Alembic inicializado y migraciones de tablas catálogo (Rol, EstadoPedido, FormaPago)
- Seed data idempotente cargando roles, estados, formas de pago y usuario admin
- `BaseRepository[T]` genérico y `UnitOfWork` context manager implementados y listos para usar
- `dependencies.py` con `get_current_user()` y `require_role()` como stubs funcionales
- Frontend React levantando con Tailwind, router base con lazy loading, providers configurados
- 4 stores Zustand tipados con persist middleware
- Instancia Axios con interceptores JWT y refresh transparente
- Manejo de errores RFC 7807 en backend y toasts en frontend
- README.md con instrucciones de setup, .env.example completos, .gitignore/.dockerignore

**Non-Goals:**
- Ningún endpoint funcional (ni auth, ni CRUD) — eso es Sprint 1+
- Ningún componente de UI funcional más allá de placeholders de rutas
- Testing (se abordará como cross-cutting en sprints posteriores)
- Deploy a producción (solo config de Docker Compose prod como template)
- Modelos SQLModel de dominio (Producto, Pedido, etc.) — solo catálogos de seed

## Decisions

### D1 — Monorepo con carpetas `backend/` y `frontend/`

**Decisión:** Dos carpetas raíz, cada una con su Dockerfile y dependencias.
**Alternativa:** Monorepo con nx/turborepo. Descartada — overhead innecesario para proyecto académico con 2 servicios.
**Rationale:** Simple, cada carpeta es un servicio Docker independiente. Docker Compose orquesta.

### D2 — Alembic con autogenerate desde SQLModel

**Decisión:** Usar `alembic revision --autogenerate` para generar migraciones desde modelos SQLModel.
**Alternativa:** Migraciones manuales SQL. Descartada — propenso a error en sincronización modelo/BD.
**Rationale:** SQLModel extiende SQLAlchemy, Alembic detecta diferencias automáticamente. Se crean todas las tablas catálogo en la primera migración.

### D3 — Seed como script Python idempotente, NO migración

**Decisión:** `python -m app.db.seed` como script separado, no como data migration de Alembic.
**Alternativa:** `INSERT` en migraciones Alembic. Descartada — mezcla esquema con datos, dificulta resetear datos sin resetear esquema.
**Rationale:** Script idempotente con `INSERT ... ON CONFLICT DO NOTHING`. Se puede ejecutar N veces sin error.

### D4 — UnitOfWork como async context manager propio (no dependencia externa)

**Decisión:** Implementar UoW a mano como `async with uow:` que gestiona session, commit y rollback.
**Alternativa:** Usar middleware de transacciones de FastAPI. Descartada — no permite control granular per-operation.
**Rationale:** El patrón UoW es un requisito de la especificación (CE-10). Implementación propia da control total y es educativamente valioso.

### D5 — `get_current_user` y `require_role` como stubs en Sprint 0

**Decisión:** Crear las funciones en `dependencies.py` pero con implementación stub que retorna un usuario de prueba. Se conectarán al JWT real en Sprint 1 (T1.1).
**Alternativa:** No crearlas hasta Sprint 1. Descartada — los routers de Sprint 1+ las necesitan como `Depends()` y es mejor tener la interfaz definida.
**Rationale:** Define el contrato temprano. Los routers pueden importarlas desde el inicio.

### D6 — Frontend: 4 stores desde el día 1, vacíos pero tipados

**Decisión:** Crear los 4 stores Zustand (auth, cart, payment, ui) con tipos completos pero estado inicial vacío.
**Alternativa:** Crear stores on-demand cuando se necesiten. Descartada — el interceptor Axios necesita `authStore` desde el inicio (T0.8 depende de T0.7).
**Rationale:** CE-11 exige los 4 stores. Crearlos temprano permite que otros módulos dependan de ellos desde Sprint 1.

### D7 — Axios interceptor wired a authStore desde Sprint 0

**Decisión:** El interceptor de request adjunta `Authorization: Bearer <token>` leyendo de `authStore.getState()`. El interceptor de response detecta 401, intenta refresh via `/auth/refresh`, y reintenta.
**Alternativa:** Configurar interceptor vacío y conectar en Sprint 1. Descartada — la lógica de refresh es compleja y es mejor tenerla lista cuando auth se conecte.
**Rationale:** Separar la lógica HTTP de la lógica de auth. Cuando T1.1 (auth backend) esté listo, el frontend ya tiene el plumbing.

### D8 — Error handling: exception handlers centralizados + formato RFC 7807

**Decisión:** Registrar exception handlers globales en `main.py` para `HTTPException`, `RequestValidationError` y excepciones genéricas, todos retornando JSON con formato `{ "detail", "code", "field" }`.
**Alternativa:** Dejar los errores default de FastAPI. Descartada — inconsistente, no RFC 7807, dificulta el frontend.
**Rationale:** CE-08 pide Swagger documentado. Errores consistentes facilitan el toast genérico del frontend.

## Risks / Trade-offs

- **[Risk] Stubs de auth pueden generar falsa sensación de seguridad** → Mitigation: Marcar explícitamente con `# TODO: Sprint 1 — connect to real JWT` y tests que fallen cuando se conecte auth real.
- **[Risk] Alembic autogenerate puede no detectar cambios en Integer[] (array PostgreSQL)** → Mitigation: Verificar migración generada manualmente antes de aplicar. Agregar `compare_type=True` en `env.py`.
- **[Risk] Hot-reload de Vite en Docker puede tener issues con Windows file watching** → Mitigation: Configurar `CHOKIDAR_USEPOLLING=true` en docker-compose si es necesario.
- **[Trade-off] Seed separado de migraciones requiere un paso extra en setup** → Aceptado. README documenta claramente: `alembic upgrade head` luego `python -m app.db.seed`.
- **[Trade-off] 4 stores vacíos agregan código sin funcionalidad visible** → Aceptado. Son foundation para todo lo que viene. CE-11 los requiere.

## Open Questions

- OQ-1: ¿Usar SQLModel `Field(sa_column=...)` para tipos avanzados (ARRAY, JSONB) o definir columnas directamente con SQLAlchemy `Column()`? → Resolver en Sprint 3 cuando se implementen productos con personalización.
