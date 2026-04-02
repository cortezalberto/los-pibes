## Context

Sprint 0-3 completos. Catálogo público con productos, filtros, detalle. cartStore existe con la estructura básica (Sprint 0) pero necesita lógica de negocio completa. Direcciones no existen aún.

## Goals / Non-Goals

**Goals:**
- cartStore con addItem inteligente (acumula cantidad si mismo producto+exclusiones)
- Personalización: excluir ingredientes removibles al agregar al carrito
- CartDrawer: sidebar drawer con lista de items, cantidades editables, total, botón checkout
- DireccionEntrega: CRUD completo con ownership por JWT
- Dirección predeterminada: cambio atómico (una sola predeterminada por usuario)
- Frontend: DireccionesManager con formulario y selector de predeterminada

**Non-Goals:**
- Validación de stock al agregar al carrito (se hace en pre-checkout, Sprint 5)
- Geocoding o validación de direcciones reales
- Múltiples carritos o carritos guardados en servidor

## Decisions

### D1 — Carrito 100% client-side (Zustand persist)

**Decisión:** El carrito vive solo en localStorage via Zustand persist. No tiene respaldo en servidor.
**Rationale:** Simplifica la arquitectura. El carrito es efímero y personal. Se valida stock en el momento del checkout (Sprint 5).

### D2 — CartItem key = producto_id + exclusiones hash

**Decisión:** Al agregar un item, se busca por `producto_id` + mismo set de `exclusiones`. Si coincide, se acumula la cantidad. Si las exclusiones son distintas (misma pizza pero sin mozzarella vs con todo), son items separados.
**Rationale:** Un mismo producto con personalizaciones distintas son conceptualmente productos distintos en el carrito.

### D3 — Dirección predeterminada con update atómico

**Decisión:** `PATCH /api/v1/direcciones/:id/predeterminada` hace: `UPDATE SET es_predeterminada=false WHERE usuario_id=X AND es_predeterminada=true`, luego `UPDATE SET es_predeterminada=true WHERE id=:id`. Todo en una transacción.
**Rationale:** Garantiza una sola predeterminada. Sin race conditions gracias a la transacción.

### D4 — Ownership de direcciones por JWT

**Decisión:** Todos los endpoints de direcciones filtran por `usuario_id` del JWT. Un usuario no puede ver/editar direcciones de otro.
**Rationale:** Seguridad básica. No se necesita RBAC adicional — es dato personal.

## Risks / Trade-offs

- **[Risk] Carrito en localStorage se pierde si se borra caché** → Aceptado. Es el comportamiento esperado para un carrito sin backend.
- **[Trade-off] Sin validación de stock al agregar** → Se valida en checkout (Sprint 5). Puede haber items en carrito con stock insuficiente momentáneamente.
