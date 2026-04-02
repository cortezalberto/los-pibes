## ADDED Requirements

### Requirement: Transition map
The system SHALL enforce the following state transitions:
- PENDIENTE → CONFIRMADO, CANCELADO
- CONFIRMADO → EN_PREP, CANCELADO
- EN_PREP → EN_CAMINO, CANCELADO (ADMIN only)
- EN_CAMINO → ENTREGADO
- ENTREGADO → (terminal, no transitions)
- CANCELADO → (terminal, no transitions)

### Requirement: Advance state endpoint
The system SHALL provide `PATCH /api/v1/pedidos/:id/avanzar` (ADMIN/PEDIDOS) accepting `{ estado_destino, comentario? }`. It SHALL validate the transition is allowed, create a HistorialEstadoPedido entry, and update the pedido.

#### Scenario: Valid transition
- **WHEN** admin advances CONFIRMADO → EN_PREP
- **THEN** estado SHALL update and historial SHALL be appended

#### Scenario: Invalid transition
- **WHEN** someone tries PENDIENTE → EN_CAMINO (skip states)
- **THEN** HTTP 400 "Invalid transition"

### Requirement: Cancel endpoint
The system SHALL provide `PATCH /api/v1/pedidos/:id/cancelar` accepting `{ comentario? }`. Cancellation allowed from PENDIENTE (any user who owns it), CONFIRMADO/EN_PREP (ADMIN/PEDIDOS), EN_CAMINO (ADMIN only).

### Requirement: Stock management on transitions
- **PENDIENTE→CONFIRMADO**: Decrement stock atomically (SELECT FOR UPDATE each product)
- **CONFIRMADO/EN_PREP/EN_CAMINO→CANCELADO**: Restore stock (increment back)
- **PENDIENTE→CANCELADO**: No stock change (was never decremented)

#### Scenario: Stock decremented on confirm
- **WHEN** a pedido with 3 items transitions PENDIENTE→CONFIRMADO
- **THEN** each product's stock SHALL decrease by the ordered quantity

#### Scenario: Stock restored on cancel after confirm
- **WHEN** a CONFIRMADO pedido is cancelled
- **THEN** each product's stock SHALL increase by the ordered quantity

### Requirement: Admin orders list
The system SHALL provide `GET /api/v1/pedidos/admin/all` (ADMIN/PEDIDOS) returning all orders with pagination and optional filter by estado_codigo.
