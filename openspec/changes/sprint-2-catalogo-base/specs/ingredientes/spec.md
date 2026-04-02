## ADDED Requirements

### Requirement: Ingrediente model
The system SHALL provide an `ingrediente` table with: `id` (SERIAL PK), `nombre` (VARCHAR(100) NN UQ), `descripcion` (TEXT NULL), `es_alergeno` (BOOLEAN NN DEFAULT false), `creado_en`, `actualizado_en`, `eliminado_en` (soft delete).

#### Scenario: Allergen ingredient
- **WHEN** an ingredient is created with `es_alergeno: true`
- **THEN** it SHALL be flagged as an allergen for display in product details

### Requirement: CRUD operations for ingredients (admin)
The system SHALL provide admin endpoints: `POST /api/v1/ingredientes` (create), `GET /api/v1/ingredientes/:id` (get), `PATCH /api/v1/ingredientes/:id` (update), `DELETE /api/v1/ingredientes/:id` (soft delete). All mutation endpoints require ADMIN or STOCK role.

#### Scenario: Create ingredient
- **WHEN** an admin creates an ingredient with `{ nombre, descripcion?, es_alergeno }`
- **THEN** the ingredient SHALL be created and returned with HTTP 201

#### Scenario: Duplicate name
- **WHEN** an admin creates an ingredient with a name that already exists
- **THEN** the response SHALL be HTTP 409 Conflict

### Requirement: Public ingredients list with allergen filter
The system SHALL provide `GET /api/v1/ingredientes` (public) with optional query param `?es_alergeno=true` to filter only allergens. Soft-deleted ingredients SHALL be excluded.

#### Scenario: Filter allergens only
- **WHEN** a public user requests GET /api/v1/ingredientes?es_alergeno=true
- **THEN** only ingredients with `es_alergeno=true` SHALL be returned

#### Scenario: List all ingredients
- **WHEN** a public user requests GET /api/v1/ingredientes without filter
- **THEN** all non-deleted ingredients SHALL be returned
