## ADDED Requirements

### Requirement: Cart validation endpoint
The system SHALL provide `POST /api/v1/pedidos/validate-cart` (requires auth) accepting a list of cart items `{ producto_id, cantidad, precio_esperado }`. It SHALL return: `{ valid: bool, items: [{ producto_id, nombre, stock_disponible, precio_actual, precio_esperado, stock_suficiente, precio_cambiado }] }`.

#### Scenario: All items valid
- **WHEN** all products have sufficient stock and prices match
- **THEN** `valid` SHALL be true and all items SHALL have `stock_suficiente=true, precio_cambiado=false`

#### Scenario: Stock insufficient
- **WHEN** a product has stock 5 but cart wants 10
- **THEN** that item SHALL have `stock_suficiente=false, stock_disponible=5`

#### Scenario: Price changed
- **WHEN** a product's current price is $150 but cart has $120
- **THEN** that item SHALL have `precio_cambiado=true, precio_actual=150`

#### Scenario: Product not found or unavailable
- **WHEN** a product doesn't exist or is unavailable
- **THEN** that item SHALL have `stock_disponible=0, stock_suficiente=false`
