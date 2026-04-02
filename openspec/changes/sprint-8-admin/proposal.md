## Why

Falta el panel de administración completo: gestión de usuarios (CRUD roles, activar/desactivar), dashboard con métricas (KPIs, gráficos), y configuración del sistema. Estos son independientes del flujo de compra y cierran los requerimientos de la spec.

Cubre T8.1 (Admin Usuarios), T8.2 (Dashboard Métricas), T8.3 (Config Sistema).

## What Changes

- Admin Usuarios: listar, editar roles, activar/desactivar, invalidar tokens
- Dashboard: KPIs (total ventas, pedidos por estado, usuarios activos, top productos), gráficos con recharts
- Config Sistema: tabla key-value para parámetros operativos (placeholder para futuro)
- Endpoints backend para métricas agregadas

## Capabilities

### New Capabilities
- `admin-usuarios`: CRUD de usuarios con gestión de roles
- `dashboard-metricas`: KPIs y gráficos para administradores
- `config-sistema`: Parámetros operativos del sistema

## Impact

- **Backend:** `app/modules/admin/` con endpoints de métricas y usuarios admin
- **Frontend:** AdminUsuarios, DashboardPage con recharts, ConfigPage
- **Criterios:** CE-08 (todos los endpoints), CE-12 (screenshots posibles de todas las pantallas)
