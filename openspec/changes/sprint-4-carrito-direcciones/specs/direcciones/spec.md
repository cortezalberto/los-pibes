## ADDED Requirements

### Requirement: DireccionEntrega model
The system SHALL provide a `direccion_entrega` table with: `id` (SERIAL PK), `usuario_id` (FK→usuario.id NN), `alias` (VARCHAR(50) NULL), `calle` (VARCHAR(200) NN), `numero` (VARCHAR(20) NULL), `piso` (VARCHAR(10) NULL), `departamento` (VARCHAR(10) NULL), `ciudad` (VARCHAR(100) NN), `codigo_postal` (VARCHAR(10) NN), `referencia` (TEXT NULL), `es_predeterminada` (BOOL NN DEFAULT false), `creado_en`, `actualizado_en`, `eliminado_en`.

### Requirement: CRUD with ownership by JWT
The system SHALL provide endpoints that only return/modify addresses belonging to the authenticated user: `GET /api/v1/direcciones` (list user's addresses), `GET /api/v1/direcciones/:id`, `POST /api/v1/direcciones` (create), `PATCH /api/v1/direcciones/:id` (update), `DELETE /api/v1/direcciones/:id` (soft delete). All require auth.

#### Scenario: User sees only their addresses
- **WHEN** user A lists their addresses
- **THEN** only addresses with `usuario_id = A.id` SHALL be returned

#### Scenario: User cannot access another user's address
- **WHEN** user A tries to GET an address belonging to user B
- **THEN** the response SHALL be HTTP 404

### Requirement: Atomic default address change
The system SHALL provide `PATCH /api/v1/direcciones/:id/predeterminada` that atomically: (1) unsets `es_predeterminada` on all user's addresses, (2) sets `es_predeterminada=true` on the target address.

#### Scenario: Change default
- **WHEN** user sets address 5 as default, and address 3 was previously default
- **THEN** address 3 SHALL have `es_predeterminada=false` and address 5 `es_predeterminada=true`

### Requirement: Frontend address manager
The system SHALL provide a DireccionesManager component accessible from the profile page or checkout, showing: list of addresses with default badge, create/edit form, delete button, "Hacer predeterminada" button.

#### Scenario: Default badge
- **WHEN** an address is the default
- **THEN** it SHALL display a "Predeterminada" badge
