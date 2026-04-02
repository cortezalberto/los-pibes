## Context

Sprint 0 (cimientos) y Sprint 1 (auth) completos. Tenemos Docker running, FastAPI con JWT, RBAC, BaseRepository, UoW. Necesitamos categorías jerárquicas, ingredientes con alérgenos, y perfil del cliente. Estas son las bases para el módulo de Productos (Sprint 3).

## Goals / Non-Goals

**Goals:**
- Categoría jerárquica (self-ref) con CTE recursivo para árbol completo
- Ingrediente con `es_alergeno` flag y filtro
- CRUD admin protegido por ADMIN/STOCK
- Endpoints públicos de consulta (categorías árbol, ingredientes)
- Perfil del cliente: ver datos, editar, cambiar contraseña
- Frontend CRUDs admin y formulario de perfil

**Non-Goals:**
- Productos (Sprint 3)
- Imágenes/uploads de categorías
- Búsqueda full-text de ingredientes

## Decisions

### D1 — Categorías como self-referencial con CTE

**Decisión:** `padre_id FK → categoria.id` nullable. Query del árbol con CTE recursivo `WITH RECURSIVE`. Validación anti-ciclos en service antes de asignar padre.
**Rationale:** RN-CA01 define categorías jerárquicas. CTE es la forma estándar en PostgreSQL.

### D2 — Soft delete condicionado en categorías

**Decisión:** No permitir soft delete si la categoría tiene productos activos asociados (se verificará en Sprint 3 cuando exista ProductoCategoria). Por ahora, soft delete libre.
**Rationale:** RN-CA03. La validación se agrega en Sprint 3.

### D3 — Ingredientes como módulo independiente

**Decisión:** Crear `app/modules/ingredientes/` con su propia layer completa (model, schemas, repo, service, router), NO como parte de categorías.
**Rationale:** Son entidades diferentes con reglas de negocio distintas. `es_alergeno` es específico de ingredientes.

### D4 — Perfil en módulo usuarios existente

**Decisión:** Los endpoints de perfil (`GET /api/v1/usuarios/me`, `PATCH /api/v1/usuarios/me`, `PATCH /api/v1/usuarios/me/password`) van en `app/modules/usuarios/router.py`, no en auth.
**Rationale:** Separación de concerns: auth maneja tokens, usuarios maneja datos de perfil.

### D5 — Cambio de contraseña requiere contraseña actual

**Decisión:** `PATCH /api/v1/usuarios/me/password` requiere `{ current_password, new_password }`. Se verifica la actual antes de cambiar.
**Rationale:** RN-AU09. Previene cambio no autorizado si alguien obtiene un token.

## Risks / Trade-offs

- **[Risk] CTE recursivo puede ser lento con muchos niveles** → Mitigation: Límite de profundidad (max 5 niveles), caching futuro. Para el scope académico, no es problema.
- **[Trade-off] Soft delete de categoría sin verificar productos** → Aceptado para Sprint 2. La validación se agrega en Sprint 3.
