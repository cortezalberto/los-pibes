## ADDED Requirements

### Requirement: Categoria model with hierarchical self-reference
The system SHALL provide a `categoria` table with: `id` (SERIAL PK), `nombre` (VARCHAR(100) NN), `descripcion` (TEXT NULL), `imagen` (VARCHAR(500) NULL), `padre_id` (FK→categoria.id NULL), `creado_en`, `actualizado_en`, `eliminado_en` (soft delete).

#### Scenario: Root category
- **WHEN** a category is created without `padre_id`
- **THEN** it SHALL be a root category (padre_id = NULL)

#### Scenario: Subcategory
- **WHEN** a category is created with `padre_id` pointing to an existing category
- **THEN** it SHALL be a child of that parent category

### Requirement: CRUD operations for categories (admin)
The system SHALL provide admin endpoints: `POST /api/v1/categorias` (create), `GET /api/v1/categorias/:id` (get), `PATCH /api/v1/categorias/:id` (update), `DELETE /api/v1/categorias/:id` (soft delete). All mutation endpoints require ADMIN or STOCK role.

#### Scenario: Create category
- **WHEN** an admin creates a category with `{ nombre, descripcion?, padre_id? }`
- **THEN** the category SHALL be created and returned with HTTP 201

#### Scenario: Anti-cycle validation
- **WHEN** an admin tries to set `padre_id` to create a circular reference (A→B→A)
- **THEN** the response SHALL be HTTP 400 with error about circular reference

#### Scenario: Soft delete
- **WHEN** an admin deletes a category
- **THEN** `eliminado_en` SHALL be set (not physically deleted)

### Requirement: Public category tree endpoint
The system SHALL provide `GET /api/v1/categorias` (public, no auth) that returns categories as a nested tree using CTE recursive query. Soft-deleted categories SHALL be excluded.

#### Scenario: Tree structure
- **WHEN** a public user requests GET /api/v1/categorias
- **THEN** the response SHALL be a list of root categories, each with nested `children` arrays

### Requirement: Category name uniqueness per parent
The system SHALL enforce unique category names within the same parent scope. Two root categories cannot share a name. Two children of the same parent cannot share a name.

#### Scenario: Duplicate name under same parent
- **WHEN** an admin creates a category with a name that already exists under the same parent
- **THEN** the response SHALL be HTTP 409 Conflict
