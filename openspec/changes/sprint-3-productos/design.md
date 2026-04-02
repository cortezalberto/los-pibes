## Context

Sprint 0-2 completos. Tenemos Docker, auth JWT, categorías jerárquicas, ingredientes con alérgenos. Ahora el modelo central: Producto con M2M y stock atómico.

## Goals / Non-Goals

**Goals:**
- Modelo Producto con todos los campos del ERD v5.0
- M2M con categorías (ProductoCategoria) e ingredientes (ProductoIngrediente con es_removible)
- Stock atómico: incrementar/decrementar con SELECT FOR UPDATE para prevenir race conditions
- Catálogo público: filtros por categoría, nombre, alérgenos excluidos, paginación offset/limit
- CRUD admin con asociación de categorías/ingredientes
- Página de catálogo frontend con grid responsive y ProductoDetail

**Non-Goals:**
- Carrito (Sprint 4)
- Imágenes upload (URL string por ahora)
- Búsqueda full-text (ILIKE es suficiente)
- Personalización por cliente (eso es del carrito)

## Decisions

### D1 — Stock con SELECT FOR UPDATE

**Decisión:** Las operaciones de stock usan `.with_for_update()` en SQLAlchemy para bloquear el row durante la transacción.
**Rationale:** RN-PE03 exige atomicidad. Previene overselling en concurrencia.

### D2 — ProductoIngrediente con es_removible

**Decisión:** La tabla pivot incluye `es_removible: bool` que indica si el ingrediente puede excluirse al personalizar.
**Rationale:** No todos los ingredientes son removibles (ej: la base de una pizza no se puede quitar).

### D3 — Paginación con offset/limit en endpoint público

**Decisión:** `GET /api/v1/productos?page=1&size=20` con response `{ items, total, page, size, pages }`.
**Rationale:** Estándar del proyecto (CLAUDE.md §7). Simple y suficiente para el volumen académico.

### D4 — Filtro por alérgenos como exclusión

**Decisión:** `?excluir_alergenos=true` filtra productos que NO contengan ingredientes con `es_alergeno=true`.
**Rationale:** El usuario quiere ver productos seguros, no listar alérgenos.

### D5 — Eager loading con selectinload para detalle

**Decisión:** `GET /productos/:id` usa `selectinload` para cargar categorías e ingredientes en una sola query.
**Rationale:** Evitar N+1 en la página de detalle.

## Risks / Trade-offs

- **[Risk] ILIKE sin índice puede ser lento** → Mitigation: Para el volumen académico (<1000 productos) es irrelevante. Índice GIN trigramas si fuera necesario.
- **[Trade-off] Filtro de alérgenos excluye todo el producto si tiene UN alérgeno** → Aceptado. Es el comportamiento esperado.
