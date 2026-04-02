## Context

Sprint 0-4 completos. Carrito client-side con items y personalización, direcciones con ownership y predeterminada. Productos con stock atómico. Auth JWT con RBAC. Este sprint es el corazón transaccional: crear un pedido atómico que bloquee stock, copie precios, y registre el estado inicial.

## Goals / Non-Goals

**Goals:**
- Validar carrito antes de checkout: stock suficiente, precios no cambiaron
- Crear pedido atómico: una sola transacción, SELECT FOR UPDATE en productos, NO decrementar stock (eso lo hace el pago en Sprint 6)
- Snapshot de precios: el precio al momento de la compra queda inmutable en DetallePedido
- Snapshot de dirección: la dirección queda como JSON en el pedido (si el usuario la edita después, el pedido no cambia)
- HistorialEstadoPedido: primer registro con estado PENDIENTE
- Checkout frontend: selección dirección, forma de pago, resumen, confirmar

**Non-Goals:**
- Decrementar stock (Sprint 6, cuando el pago se confirma)
- Pagos (Sprint 6)
- FSM de estados (Sprint 6)
- Gestión de pedidos admin (Sprint 6)

## Decisions

### D1 — NO decrementar stock al crear pedido

**Decisión:** El stock NO se decrementa al crear el pedido. Solo se VERIFICA que hay stock suficiente con SELECT FOR UPDATE. El decremento ocurre cuando el pago es confirmado (Sprint 6, FSM PENDIENTE→CONFIRMADO).
**Rationale:** Un pedido PENDIENTE puede no pagarse nunca. Si decrementamos stock al crear, un usuario malicioso podría "reservar" todo el stock sin pagar. El patrón correcto es: verificar → crear pedido PENDIENTE → el pago confirma → entonces sí decrementar.

### D2 — Snapshot de dirección como JSON en pedido

**Decisión:** `direccion_snapshot: JSONB` en la tabla pedido. Se copia toda la dirección al momento de crear el pedido.
**Rationale:** Si el usuario edita o borra su dirección después, el pedido conserva la dirección original. Es un requisito de la spec (knowledge-base/05_reglas_de_negocio.md RN-PE04).

### D3 — Snapshot de precio en DetallePedido

**Decisión:** `precio_snapshot: NUMERIC(10,2)` en detalle_pedido. Se copia el precio_base del producto al momento de la compra.
**Rationale:** Si el admin cambia el precio después, los pedidos existentes no se alteran.

### D4 — Validación pre-checkout como endpoint separado

**Decisión:** `POST /api/v1/pedidos/validate-cart` recibe los items del carrito y retorna: items válidos, items con stock insuficiente, items con precio cambiado.
**Rationale:** Permite al frontend mostrar warnings antes de confirmar. El checkout puede llamar a este endpoint y luego al de creación.

### D5 — HistorialEstadoPedido append-only

**Decisión:** Solo INSERT, nunca UPDATE ni DELETE en historial. Cada cambio de estado agrega un registro con timestamp y usuario que realizó el cambio.
**Rationale:** Audit trail inmutable. Requerido por la spec.

## Risks / Trade-offs

- **[Risk] Race condition entre validación y creación** → Mitigation: La creación del pedido RE-VERIFICA stock con SELECT FOR UPDATE. La validación es informativa, la verificación real es atómica.
- **[Trade-off] Stock no se reserva → otro usuario puede comprar el último ítem** → Aceptado. Es el modelo estándar de e-commerce sin reservas.
