## ADDED Requirements

### Requirement: Admin products CRUD page
The system SHALL provide an admin page at `/admin/productos` with: table listing products (nombre, precio, stock, disponible), create/edit form with category multi-select and ingredient multi-select with es_removible checkbox per ingredient. Protected for ADMIN/STOCK.

#### Scenario: Create product with associations
- **WHEN** admin fills the form with categories and ingredients
- **THEN** the product SHALL be created with all M2M associations

### Requirement: Stock management table
The system SHALL provide a StockTable component (or section in the products admin) where ADMIN/STOCK can quickly adjust stock quantities via +/- buttons or direct input. Changes SHALL use the atomic stock endpoint.

#### Scenario: Quick stock adjustment
- **WHEN** admin clicks +10 on a product row
- **THEN** stock SHALL increase by 10 via the atomic endpoint
