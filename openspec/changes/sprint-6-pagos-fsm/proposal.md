## Why

Los pedidos se crean en estado PENDIENTE (Sprint 5) pero no hay forma de pagarlos ni avanzar su ciclo de vida. Este sprint implementa la FSM de transiciones de estado (PENDIENTE→CONFIRMADO→EN_PREP→EN_CAMINO→ENTREGADO, con CANCELADO desde cualquier estado no-terminal), el modelo de Pago con integración MercadoPago (preferencia, webhook IPN), y el decremento atómico de stock al confirmar pago. Es el anti-patrón #1 del DAG: **FSM ANTES que pagos** (el webhook necesita la FSM para hacer PENDIENTE→CONFIRMADO).

Cubre T6.2 (FSM Backend), T6.1 (Pagos Backend), T6.3 (Pagos+FSM Frontend).

## What Changes

- FSM service con mapa de transiciones válidas y validación por rol
- `avanzar_estado()` — avanza el pedido con historial append-only
- Stock atómico: decrementar al confirmar (PENDIENTE→CONFIRMADO), restaurar al cancelar
- Modelo `Pago` con idempotency_key UUID, mp_payment_id, mp_status
- Endpoint crear preferencia MercadoPago (genera link de pago)
- Webhook IPN: recibe notificación de MP, verifica contra API, dispara FSM
- Frontend: CardPayment (SDK React MP), GestionPedidos (admin avanza estados), paymentStore, polling
- Frontend admin: tabla de pedidos con avance de estado y cancelación

## Capabilities

### New Capabilities
- `fsm-pedidos`: Máquina de estados finitos con transiciones validadas, stock management en transiciones
- `pagos-backend`: Modelo Pago, integración MercadoPago SDK, preferencia, webhook IPN con verificación
- `pagos-fsm-frontend`: CardPayment con SDK MP, GestionPedidos admin, paymentStore, polling

### Modified Capabilities

(Ninguna.)

## Impact

- **Backend:** `app/modules/pedidos/` ampliado (FSM service, nuevos endpoints), `app/modules/pagos/` completo
- **Frontend:** `src/features/store/CardPayment`, `src/features/admin/GestionPedidos`, paymentStore wiring
- **APIs:** POST /pedidos/:id/avanzar, POST /pedidos/:id/cancelar, POST /pagos/preference, POST /pagos/webhook
- **Migración:** tabla pago
- **Criterios:** CE-09 (Pago sandbox E2E), CE-10 (UoW correcto en transiciones)
