## ADDED Requirements

### Requirement: Producto model with M2M relationships
The system SHALL provide a `producto` table with: `id` (SERIAL PK), `nombre` (VARCHAR(200) NN), `descripcion` (TEXT NULL), `imagen` (VARCHAR(500) NULL), `precio_base` (NUMERIC(10,2) NN), `stock_cantidad` (INT NN DEFAULT 0), `disponible` (BOOL NN DEFAULT true), `creado_en`, `actualizado_en`, `eliminado_en`. Plus pivot tables `producto_categoria` (producto_id, categoria_id) and `producto_ingrediente` (producto_id, ingrediente_id, es_removible BOOL DEFAULT true).

#### Scenario: Product with categories and ingredients
- **WHEN** a product is created with category IDs and ingredient IDs
- **THEN** pivot table records SHALL link the product to those categories and ingredients

### Requirement: Admin CRUD for products
The system SHALL provide admin endpoints: `POST /api/v1/productos` (create with category_ids and ingredient_ids), `PATCH /api/v1/productos/:id` (update fields + associations), `DELETE /api/v1/productos/:id` (soft delete). Requires ADMIN or STOCK role.

#### Scenario: Create product with associations
- **WHEN** admin sends `{ nombre, precio_base, stock_cantidad, categoria_ids: [1,2], ingrediente_ids: [{id:1, es_removible:true}] }`
- **THEN** product SHALL be created with M2M links and returned with HTTP 201

### Requirement: Atomic stock management
The system SHALL provide `PATCH /api/v1/productos/:id/stock` accepting `{ cantidad: int }` (positive to increment, negative to decrement). The operation SHALL use SELECT FOR UPDATE to prevent race conditions. Stock SHALL NOT go below 0.

#### Scenario: Decrement stock
- **WHEN** stock is decremented by 5 and current stock is 10
- **THEN** stock SHALL become 5

#### Scenario: Insufficient stock
- **WHEN** stock is decremented by 15 and current stock is 10
- **THEN** the response SHALL be HTTP 400 "Insufficient stock"

### Requirement: Public catalog with filters and pagination
The system SHALL provide `GET /api/v1/productos` (public) with query params: `?page=1&size=20&categoria_id=X&nombre=search&excluir_alergenos=true`. Response SHALL be `{ items, total, page, size, pages }`. Soft-deleted and unavailable products SHALL be excluded.

#### Scenario: Filter by category
- **WHEN** `?categoria_id=1` is provided
- **THEN** only products associated with category 1 SHALL be returned

#### Scenario: Search by name
- **WHEN** `?nombre=pizza` is provided
- **THEN** products with "pizza" in their name (case-insensitive) SHALL be returned

#### Scenario: Exclude allergens
- **WHEN** `?excluir_alergenos=true` is provided
- **THEN** products containing any ingredient with `es_alergeno=true` SHALL be excluded

### Requirement: Product detail with eager loading
The system SHALL provide `GET /api/v1/productos/:id` (public) returning the product with categories and ingredients eagerly loaded. Each ingredient SHALL include its `es_removible` flag.

#### Scenario: Detail includes associations
- **WHEN** a product detail is requested
- **THEN** the response SHALL include `categorias: [...]` and `ingredientes: [{..., es_removible}]`
