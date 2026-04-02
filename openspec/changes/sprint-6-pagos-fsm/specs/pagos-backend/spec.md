## ADDED Requirements

### Requirement: Pago model
The system SHALL provide a `pago` table with: `id` (SERIAL PK), `pedido_id` (FK→pedido.id NN), `monto` (NUMERIC(10,2) NN), `mp_payment_id` (BIGINT NULL), `mp_status` (VARCHAR(30) NN DEFAULT 'pending'), `external_reference` (VARCHAR(100) NN), `idempotency_key` (VARCHAR(36) UQ NN), `creado_en`, `actualizado_en`.

### Requirement: Create MercadoPago preference
The system SHALL provide `POST /api/v1/pagos/preference` (requires CLIENT auth) accepting `{ pedido_id }`. It SHALL: verify pedido ownership and status PENDIENTE, generate UUID idempotency_key, create MP preference with items from pedido detalles, external_reference=pedido_id, save Pago record, return `{ preference_id, init_point }`.

#### Scenario: Preference created
- **WHEN** a client requests a payment preference for their PENDIENTE pedido
- **THEN** a Pago record SHALL be created and MP preference_id returned

#### Scenario: Pedido not PENDIENTE
- **WHEN** preference is requested for a non-PENDIENTE pedido
- **THEN** HTTP 400 "Pedido is not in PENDIENTE state"

### Requirement: Webhook IPN endpoint
The system SHALL provide `POST /api/v1/pagos/webhook` (public, no auth) that receives MP notifications. On `topic=payment`: (1) extract payment_id, (2) GET /v1/payments/:id from MP API to verify, (3) update Pago record with mp_payment_id and mp_status, (4) if status=approved → trigger FSM PENDIENTE→CONFIRMADO with stock decrement.

#### Scenario: Payment approved via webhook
- **WHEN** MP sends webhook with approved payment
- **THEN** Pago.mp_status SHALL be "approved", pedido SHALL transition to CONFIRMADO, stock SHALL be decremented

#### Scenario: Payment rejected
- **WHEN** MP sends webhook with rejected payment
- **THEN** Pago.mp_status SHALL be "rejected", pedido remains PENDIENTE

### Requirement: Get payment status
The system SHALL provide `GET /api/v1/pagos/:pedido_id/status` (requires auth) returning the latest payment status for a pedido.
