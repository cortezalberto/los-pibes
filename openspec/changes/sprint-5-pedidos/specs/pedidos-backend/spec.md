## ADDED Requirements

### Requirement: Pedido, DetallePedido, HistorialEstadoPedido models
The system SHALL provide:
- `pedido` table: id, usuario_id FK, estado_codigo FK→estado_pedido, forma_pago_codigo FK→forma_pago, direccion_id FK→direccion_entrega NULL, costo_envio NUMERIC(10,2) DEFAULT 0, total NUMERIC(10,2), direccion_snapshot JSONB NULL, notas TEXT NULL, creado_en, actualizado_en
- `detalle_pedido` table: id, pedido_id FK, producto_id FK, nombre_snapshot VARCHAR(200), precio_snapshot NUMERIC(10,2), cantidad INT, subtotal NUMERIC(10,2), personalizacion JSONB NULL (excluded ingredient IDs), creado_en
- `historial_estado_pedido` table: id, pedido_id FK, estado_codigo FK→estado_pedido, usuario_id FK (who changed it), comentario TEXT NULL, creado_en. APPEND-ONLY (never UPDATE or DELETE).

### Requirement: Create order atomically
The system SHALL provide `POST /api/v1/pedidos` (requires CLIENT auth) accepting `{ direccion_id, forma_pago_codigo, notas?, items: [{ producto_id, cantidad, exclusiones? }] }`. The operation SHALL:
1. Lock each product row with SELECT FOR UPDATE
2. Verify stock is sufficient for each item
3. Snapshot prices from products into DetallePedido
4. Snapshot address into Pedido.direccion_snapshot
5. Calculate total (sum of subtotals + costo_envio)
6. Create Pedido with estado PENDIENTE
7. Create HistorialEstadoPedido entry
8. All in a single transaction — rollback on any failure

#### Scenario: Successful order creation
- **WHEN** all items have sufficient stock and the address exists
- **THEN** the order SHALL be created with status PENDIENTE and HTTP 201

#### Scenario: Insufficient stock during creation
- **WHEN** a product has less stock than requested (verified with FOR UPDATE)
- **THEN** the entire transaction SHALL rollback and response SHALL be HTTP 400

#### Scenario: Snapshot immutability
- **WHEN** a product price changes after order creation
- **THEN** the order's `precio_snapshot` SHALL retain the original price

### Requirement: List user orders
The system SHALL provide `GET /api/v1/pedidos` (requires auth) returning the authenticated user's orders with pagination. Each order SHALL include estado, total, creado_en, and item count.

#### Scenario: User sees only their orders
- **WHEN** user A lists orders
- **THEN** only orders with `usuario_id = A.id` SHALL be returned

### Requirement: Get order detail
The system SHALL provide `GET /api/v1/pedidos/:id` (requires auth) returning full order detail: pedido info, detalles with snapshots, historial de estados. Ownership enforced.

#### Scenario: Full detail with history
- **WHEN** the order owner requests detail
- **THEN** response SHALL include detalles[] and historial[]
