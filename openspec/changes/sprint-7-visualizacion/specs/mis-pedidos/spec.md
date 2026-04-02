## ADDED Requirements

### Requirement: Mis Pedidos page
The system SHALL provide a MisPedidosPage at `/mis-pedidos` (requires CLIENT auth) showing the user's orders in a paginated table with: pedido ID, estado badge (color-coded), total, fecha, item count. Filter dropdown by estado. Click row navigates to detail.

### Requirement: Pedido detail page
The system SHALL provide a PedidoDetailPage at `/mis-pedidos/:id` showing: order header (id, estado, fecha, total), delivery address (from snapshot), payment method, items table (nombre_snapshot, precio_snapshot, cantidad, subtotal, personalizaciones), and HistorialTimeline component.

### Requirement: HistorialTimeline component
The system SHALL provide a reusable HistorialTimeline showing state changes as a vertical timeline with: estado badge, timestamp, actor name, comment (if any). Most recent at top.
