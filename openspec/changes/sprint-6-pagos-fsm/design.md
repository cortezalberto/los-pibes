## Context

Sprint 0-5 completos. Pedidos se crean PENDIENTE con snapshots y sin decrementar stock. Necesitamos la FSM de estados y el sistema de pagos.

## Goals / Non-Goals

**Goals:**
- FSM con mapa de transiciones estricto, validación por rol del actor
- Decrementar stock atómico al confirmar (PENDIENTE→CONFIRMADO)
- Restaurar stock al cancelar (si ya se había decrementado)
- Modelo Pago con idempotency_key UUID
- Crear preferencia MercadoPago (checkout pro/API)
- Webhook IPN: verificar pago contra API MP, si approved → FSM PENDIENTE→CONFIRMADO automático
- Admin puede avanzar estados manualmente y cancelar
- Frontend: flujo de pago con SDK MP, admin gestión de pedidos

**Non-Goals:**
- Múltiples pasarelas de pago (solo MercadoPago)
- Devoluciones / refunds
- Notificaciones push / email al cambiar estado

## Decisions

### D1 — FSM como mapa de transiciones en service (no librería externa)

**Decisión:** Diccionario Python `TRANSITIONS = { "PENDIENTE": ["CONFIRMADO", "CANCELADO"], ... }`. Función `avanzar_estado()` valida contra el mapa.
**Rationale:** Simple, testeable, sin dependencias externas. Suficiente para 6 estados y ~8 transiciones.

### D2 — Stock decrementado SOLO en PENDIENTE→CONFIRMADO

**Decisión:** El stock se decrementa atómicamente (SELECT FOR UPDATE + UPDATE) cuando el pedido pasa de PENDIENTE a CONFIRMADO (lo que típicamente dispara el webhook de MP al confirmar pago).
**Rationale:** Un pedido PENDIENTE no tiene stock reservado (D1 de Sprint 5). La confirmación de pago es el momento seguro para decrementar.

### D3 — Stock restaurado en cancelación (si estado >= CONFIRMADO)

**Decisión:** Si un pedido CONFIRMADO, EN_PREP o EN_CAMINO se cancela, el stock se restaura (se incrementa). Si el pedido estaba PENDIENTE, no hay nada que restaurar.
**Rationale:** Coherencia contable. El stock decrementado al confirmar debe volver al cancelar.

### D4 — Webhook IPN verifica contra API MP antes de confiar

**Decisión:** El webhook recibe `{ id, topic }` de MP, pero NO confía ciegamente. Consulta `GET /v1/payments/:id` a la API de MP para verificar el status real.
**Rationale:** RN-PA03. Previene fraude por webhook spoofing.

### D5 — Preferencia MP con external_reference = pedido_id

**Decisión:** Al crear la preferencia MP, se usa `external_reference: str(pedido_id)` para vincular el pago con el pedido.
**Rationale:** Estándar de MP. El webhook incluye el external_reference para identificar qué pedido se pagó.

### D6 — idempotency_key UUID generado en backend

**Decisión:** Al crear la preferencia, se genera un UUID y se envía como header X-Idempotency-Key a MP. Se guarda en el modelo Pago.
**Rationale:** RN-PA04. Previene cobros duplicados si se reintenta la creación de preferencia.

### D7 — Frontend usa Checkout Bricks (SDK React)

**Decisión:** Usar `@mercadopago/sdk-react` con StatusScreen brick para mostrar resultado del pago.
**Alternativa:** Redirect a checkout MP externo. Más simple pero peor UX.
**Rationale:** CE-09 pide pago sandbox E2E. Bricks integra en la app.

## Risks / Trade-offs

- **[Risk] MP sandbox puede tener latencia en webhooks** → Mitigation: Polling del status de pago como fallback (refetchInterval en frontend).
- **[Risk] Webhook spoofing** → Mitigation: Siempre verificar contra API MP (D4).
- **[Trade-off] Sin webhook real en dev local** → Usar polling o ngrok/localtunnel para testing.
