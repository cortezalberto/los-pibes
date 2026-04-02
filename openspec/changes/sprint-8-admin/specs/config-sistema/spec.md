## ADDED Requirements

### Requirement: System config table
The system SHALL provide a `configuracion` table: id, clave VARCHAR(100) UQ, valor TEXT, descripcion TEXT NULL, actualizado_en. CRUD for ADMIN only.

### Requirement: Config admin page
The system SHALL provide `/admin/config` with table listing config entries and inline editing.
