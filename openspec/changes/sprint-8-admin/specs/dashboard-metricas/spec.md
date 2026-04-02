## ADDED Requirements

### Requirement: Metrics endpoint
The system SHALL provide `GET /api/v1/admin/metrics` (ADMIN) returning: total_ventas (sum of completed order totals), total_pedidos, pedidos_por_estado (count per estado), total_usuarios, top_productos (top 5 by quantity sold).

### Requirement: Dashboard page with charts
The system SHALL provide a DashboardPage at `/admin/dashboard` with: 4 KPI cards (total ventas, pedidos, usuarios, productos), bar chart pedidos por estado, bar chart top productos (recharts).
