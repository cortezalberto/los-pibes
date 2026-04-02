## 1. Admin Backend — Usuarios y Métricas (T8.1+T8.2)

- [x] 1.1 Crear `app/modules/admin/schemas.py`: AdminUsuarioResponse, ToggleActiveRequest, UpdateRolesRequest, MetricsResponse (total_ventas, total_pedidos, pedidos_por_estado, total_usuarios, top_productos)
- [x] 1.2 Crear `app/modules/admin/service.py`: list_users (paginado), toggle_active (+ revoke tokens), update_roles (proteger último ADMIN), get_metrics (queries agregadas)
- [x] 1.3 Crear `app/modules/admin/router.py`: GET /usuarios (paginado), PATCH /usuarios/:id/toggle-active, PATCH /usuarios/:id/roles, GET /metrics — todos ADMIN only
- [x] 1.4 Registrar admin router en main.py: prefix="/api/v1/admin"

## 2. Config Sistema Backend (T8.3)

- [x] 2.1 Crear modelo `Configuracion` en `app/modules/admin/model.py`: id, clave UQ, valor TEXT, descripcion TEXT NULL, actualizado_en
- [x] 2.2 Agregar CRUD endpoints config: GET /admin/config, PATCH /admin/config/:id — ADMIN only
- [x] 2.3 Migración para tabla configuracion

## 3. Admin Frontend — Usuarios (T8.1)

- [x] 3.1 Crear hooks `src/hooks/useAdmin.ts`: useAdminUsers (paginado), useToggleActive, useUpdateRoles, useMetrics, useConfig, useUpdateConfig
- [x] 3.2 Crear `src/features/admin/UsuariosCRUD.tsx`: tabla con badges roles y activo, toggle button, edit roles modal con checkboxes
- [x] 3.3 Crear `src/pages/admin/UsuariosPage.tsx`: wraps UsuariosCRUD
- [x] 3.4 Agregar ruta /admin/usuarios protegida ADMIN en router + link Navbar

## 4. Dashboard Frontend (T8.2)

- [x] 4.1 Instalar recharts
- [x] 4.2 Actualizar `src/pages/admin/DashboardPage.tsx`: 4 KPI cards + BarChart pedidos por estado + BarChart top productos
- [x] 4.3 Agregar estilos para KPI cards

## 5. Config Frontend (T8.3)

- [x] 5.1 Crear `src/pages/admin/ConfigPage.tsx`: tabla de config con edición inline
- [x] 5.2 Agregar ruta /admin/config protegida ADMIN en router

## 6. Verificación

- [x] 6.1 Verificar admin users list via curl
- [x] 6.2 Verificar toggle active + revoke tokens
- [x] 6.3 Verificar update roles + protección último ADMIN
- [x] 6.4 Verificar metrics endpoint
- [x] 6.5 Verificar TypeScript compila sin errores
