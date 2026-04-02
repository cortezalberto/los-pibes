## Context

Sprint 0-7 completos. El flujo de compra E2E funciona. Falta el panel admin completo.

## Goals / Non-Goals

**Goals:**
- Listar usuarios con roles, activar/desactivar, editar roles
- Invalidar refresh tokens al desactivar usuario
- Dashboard con 4 KPIs + gráficos (ventas por período, pedidos por estado, top productos)
- Instalar recharts para gráficos
- Config sistema como tabla key-value (CRUD básico)

**Non-Goals:**
- Analytics avanzados
- Exportar datos a CSV/PDF
- Logs de auditoría (más allá de HistorialEstadoPedido)

## Decisions

### D1 — Métricas con queries SQL agregadas (no CQRS)
**Rationale:** Volumen académico. Queries directas a las tablas existentes son suficientes.

### D2 — recharts para gráficos
**Rationale:** Librería popular, bien documentada, soporta React 18/19.

### D3 — Config como tabla simple key-value
**Rationale:** Placeholder para futuro. No se implementa lógica de negocio basada en config en este sprint.
