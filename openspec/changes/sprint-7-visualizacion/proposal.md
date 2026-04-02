## Why

El cliente puede crear pedidos y pagarlos pero no puede ver su historial ni el detalle con snapshots. Falta la página "Mis Pedidos" con listado, filtros, detalle con historial timeline, y mejoras de UX post-pago. Este sprint cierra la experiencia del cliente.

Cubre T7.1 (Mis Pedidos) y T7.2 (Feedback UX).

## What Changes

- MisPedidosPage: listado paginado de pedidos del usuario con filtro por estado
- PedidoDetailPage: detalle completo con snapshots, ingredientes, historial timeline
- Feedback UX: mejoras en confirmación post-pedido, retorno de MP, toast notifications
- HistorialTimeline component: timeline visual de cambios de estado

## Capabilities

### New Capabilities
- `mis-pedidos`: Listado y detalle de pedidos del cliente con timeline
- `feedback-ux`: Mejoras de UX post-checkout y post-pago

## Impact

- **Frontend:** MisPedidosPage, PedidoDetailPage, HistorialTimeline, mejoras UX
- **Backend:** Ningún cambio (endpoints ya existen de Sprint 5+6)
