## Context

Sprint 0-6 completos. Backend tiene GET /pedidos (listado usuario), GET /pedidos/:id (detalle con detalles+historial). Frontend tiene hooks usePedidos y usePedido. Solo falta la UI de visualización.

## Goals / Non-Goals

**Goals:**
- MisPedidosPage con listado paginado, filtro por estado, badges color-coded
- PedidoDetailPage con info completa: datos generales, items con snapshots, dirección snapshot, historial timeline
- HistorialTimeline: componente visual con puntos y líneas mostrando la progresión del pedido
- Feedback mejorado: toast más descriptivo, estado visual claro

**Non-Goals:**
- Notificaciones push/email
- Tracking real-time del repartidor
- Reordenar pedido anterior

## Decisions

### D1 — PedidoDetail como página separada (no modal)
**Rationale:** El detalle es complejo (items + dirección + timeline). Una página da más espacio.

### D2 — HistorialTimeline como componente reutilizable
**Rationale:** Se usa en PedidoDetail del cliente y en GestionPedidos del admin.
