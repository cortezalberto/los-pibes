## 1. FSM Backend (T6.2) — PRIMERO

- [x] 1.1 Crear `app/modules/pedidos/fsm.py`: TRANSITIONS dict, validate_transition(current, target), get_allowed_transitions(current), validate_actor_role(current, target, roles)
- [x] 1.2 Crear service functions en `app/modules/pedidos/service.py`: `avanzar_estado(session, pedido_id, estado_destino, actor_id, actor_roles, comentario?)` — validar transición, actualizar estado, crear historial
- [x] 1.3 Implementar stock management en transiciones: decrementar en PENDIENTE→CONFIRMADO (SELECT FOR UPDATE), restaurar en *→CANCELADO (si estado previo >= CONFIRMADO)
- [x] 1.4 Implementar `cancelar_pedido(session, pedido_id, actor_id, actor_roles, comentario?)` — validar que no sea terminal, validar permisos (owner si PENDIENTE, ADMIN/PEDIDOS si CONFIRMADO+)
- [x] 1.5 Crear endpoints: PATCH /pedidos/:id/avanzar (ADMIN/PEDIDOS), PATCH /pedidos/:id/cancelar (auth + ownership/role check)
- [x] 1.6 Crear endpoint admin: GET /pedidos/admin/all (ADMIN/PEDIDOS, paginado, filtro ?estado)

## 2. Pagos Backend — Modelo y Preferencia (T6.1a)

- [x] 2.1 Crear modelo `Pago` en `app/modules/pagos/model.py`: id, pedido_id FK, monto NUMERIC(10,2), mp_payment_id BIGINT NULL, mp_status VARCHAR(30) default 'pending', external_reference VARCHAR(100), idempotency_key VARCHAR(36) UQ, creado_en, actualizado_en
- [x] 2.2 Crear `app/modules/pagos/schemas.py`: PreferenceRequest(pedido_id), PreferenceResponse(preference_id, init_point), PagoStatusResponse(mp_status, mp_payment_id, pedido_id), WebhookPayload
- [x] 2.3 Crear `app/modules/pagos/repository.py`: create_pago, find_by_pedido, find_by_external_reference, update_status
- [x] 2.4 Crear `app/modules/pagos/mp_client.py`: wrapper para MercadoPago SDK — create_preference(items, external_ref, idempotency_key), get_payment(payment_id)
- [x] 2.5 Crear `app/modules/pagos/service.py`: create_preference (validar pedido PENDIENTE + ownership, crear Pago, llamar MP), process_webhook (verificar contra API, actualizar pago, disparar FSM si approved)

## 3. Pagos Backend — Router y Webhook (T6.1b)

- [x] 3.1 Crear `app/modules/pagos/router.py`: POST /preference (CLIENT auth), POST /webhook (público, sin auth), GET /:pedido_id/status (auth)
- [x] 3.2 Registrar router en main.py: prefix="/api/v1/pagos"
- [x] 3.3 Instalar `mercadopago` SDK en requirements.txt

## 4. Migraciones

- [x] 4.1 Agregar import Pago en alembic/env.py
- [x] 4.2 Generar y aplicar migración

## 5. Pagos+FSM Frontend (T6.3)

- [x] 5.1 Instalar `@mercadopago/sdk-react` en frontend
- [x] 5.2 Crear hooks `src/hooks/usePagos.ts`: useCreatePreference (mutation), usePaymentStatus (query con refetchInterval), useAdvanceOrder (mutation), useCancelOrder (mutation), useAdminOrders (query paginada con filtro estado)
- [x] 5.3 Crear `src/features/store/PaymentFlow.tsx`: tras crear pedido, si MP → crear preferencia, mostrar Wallet brick o redirect a init_point, polling status
- [x] 5.4 Crear `src/pages/PaymentResultPage.tsx`: muestra resultado del pago (approved/rejected/pending) con mensajes y links
- [x] 5.5 Crear `src/features/admin/GestionPedidos.tsx`: tabla de todos los pedidos (admin), badges de estado color-coded, botones avanzar/cancelar con modal de confirmación
- [x] 5.6 Actualizar `src/pages/admin/PedidosAdminPage.tsx` para usar GestionPedidos
- [x] 5.7 Agregar ruta /payment-result en router
- [x] 5.8 Integrar paymentStore: setStatus en el flujo de pago

## 6. Verificación

- [x] 6.1 Verificar FSM: avanzar PENDIENTE→CONFIRMADO (stock decrementado), CONFIRMADO→EN_PREP, etc.
- [x] 6.2 Verificar FSM: transición inválida → 400
- [x] 6.3 Verificar FSM: cancelar desde CONFIRMADO → stock restaurado
- [x] 6.4 Verificar crear preferencia MP (o mock si no hay credenciales)
- [x] 6.5 Verificar admin list con filtro por estado
- [x] 6.6 Verificar TypeScript compila sin errores
