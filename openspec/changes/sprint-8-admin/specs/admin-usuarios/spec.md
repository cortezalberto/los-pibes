## ADDED Requirements

### Requirement: Admin users list
The system SHALL provide `GET /api/v1/admin/usuarios` (ADMIN) returning all users with pagination: id, nombre, apellido, email, roles, activo, creado_en.

### Requirement: Toggle user active status
The system SHALL provide `PATCH /api/v1/admin/usuarios/:id/toggle-active` (ADMIN) toggling the user's `activo` flag. If deactivating, all refresh tokens SHALL be revoked.

### Requirement: Update user roles
The system SHALL provide `PATCH /api/v1/admin/usuarios/:id/roles` (ADMIN) accepting `{ roles: string[] }`. The last ADMIN cannot have ADMIN role removed (RN-RB04).

### Requirement: Admin users frontend page
The system SHALL provide `/admin/usuarios` with: table (nombre, email, roles badges, activo badge), toggle active button, edit roles modal with checkboxes. Protected for ADMIN only.
