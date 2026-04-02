## Why

Con el catálogo público funcionando (Sprint 3), el usuario puede ver productos pero no puede comprarlos. Necesitamos el carrito de compras (client-side en Zustand, sin backend) y las direcciones de entrega (CRUD backend + frontend). Ambos son prerequisitos del checkout (Sprint 5): el carrito aporta los items y la dirección el destino. Son independientes entre sí y pueden implementarse en paralelo.

Cubre T4.1 (Carrito Frontend) y T4.2 (Direcciones Backend+Frontend).

## What Changes

- Completar cartStore con lógica de negocio: addItem con acumulación por producto+exclusiones, personalización (excluir ingredientes), CartDrawer UI con resumen y acciones
- Modelo `DireccionEntrega` en BD con campos de dirección completa y flag predeterminada
- CRUD backend de direcciones con ownership por JWT (solo el dueño ve/edita sus direcciones)
- Cambio de dirección predeterminada atómico (desmarcar anterior + marcar nueva)
- Frontend: CartDrawer (sidebar drawer), DireccionesManager (CRUD con formulario)
- Integración: botón "Agregar al carrito" en CatalogoGrid/ProductoDetail conectado al cartStore

## Capabilities

### New Capabilities
- `carrito`: Lógica completa del carrito client-side con persistencia, personalización, y drawer UI
- `direcciones`: CRUD de direcciones de entrega con ownership y predeterminada atómica

### Modified Capabilities

(Ninguna.)

## Impact

- **Backend:** `app/modules/direcciones/` completo (model, schemas, repo, service, router)
- **Frontend:** cartStore completado, CartDrawer UI, DireccionesManager, hooks
- **APIs:** CRUD /api/v1/direcciones, PATCH /api/v1/direcciones/:id/predeterminada
- **Migración:** tabla direccion_entrega
- **Estado client-side:** cartStore ahora con lógica real y drawer UI
