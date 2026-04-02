## ADDED Requirements

### Requirement: Payment initiation in checkout
After order creation (Sprint 5), if payment method is MERCADOPAGO, the system SHALL automatically create a preference and redirect/show the MP payment brick.

### Requirement: Payment status polling
The system SHALL poll `GET /api/v1/pagos/:pedido_id/status` every 5 seconds after payment initiation until status is approved, rejected, or timeout (2 minutes).

### Requirement: Admin order management page
The system SHALL provide an admin page at `/admin/pedidos` showing all orders in a table with: id, cliente, estado (color-coded badge), total, fecha. Each row SHALL have buttons to advance state or cancel, based on the FSM rules.

#### Scenario: Advance order
- **WHEN** admin clicks "Avanzar" on a CONFIRMADO order
- **THEN** a modal SHALL show the next valid state (EN_PREP) with optional comment, and on confirm the order SHALL transition

### Requirement: Payment feedback page
The system SHALL display payment result (approved/rejected/pending) after MP redirect back, with appropriate messaging and next steps.
