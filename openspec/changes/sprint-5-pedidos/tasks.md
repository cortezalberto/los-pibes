## 1. Pedidos Backend — Modelos (T5.2a)

- [x] 1.1 Crear modelo `Pedido` en `app/modules/pedidos/model.py`: id, usuario_id FK, estado_codigo FK→estado_pedido (default PENDIENTE), forma_pago_codigo FK→forma_pago, direccion_id FK→direccion_entrega NULL, costo_envio NUMERIC(10,2) default 0, total NUMERIC(10,2), direccion_snapshot JSONB NULL, notas TEXT NULL, creado_en, actualizado_en
- [x] 1.2 Crear modelo `DetallePedido`: id, pedido_id FK, producto_id FK, nombre_snapshot VARCHAR(200), precio_snapshot NUMERIC(10,2), cantidad INT, subtotal NUMERIC(10,2), personalizacion JSONB NULL, creado_en
- [x] 1.3 Crear modelo `HistorialEstadoPedido`: id, pedido_id FK, estado_codigo FK→estado_pedido, usuario_id FK (quien cambió), comentario TEXT NULL, creado_en

## 2. Pedidos Backend — Schemas (T5.2b)

- [x] 2.1 Crear schemas request: CartItemInput (producto_id, cantidad, exclusiones?), CrearPedidoRequest (direccion_id, forma_pago_codigo, notas?, items: list[CartItemInput])
- [x] 2.2 Crear schemas response: DetallePedidoResponse, HistorialResponse, PedidoResponse (con detalles y historial), PedidoListItem (resumen para listado), PaginatedPedidoResponse
- [x] 2.3 Crear schemas validación: ValidateCartRequest (items: list[{producto_id, cantidad, precio_esperado}]), ValidateCartResponse (valid, items con stock/precio info)

## 3. Pedidos Backend — Repository (T5.2c)

- [x] 3.1 Crear repository: create_pedido, create_detalles (bulk), create_historial, get_by_id (eager load detalles+historial), list_by_user (paginado)
- [x] 3.2 Implementar get_productos_for_update(producto_ids) — SELECT FOR UPDATE que bloquea los rows

## 4. Pedidos Backend — Service (T5.2d)

- [x] 4.1 Implementar validate_cart(session, items): para cada item verificar stock y precio actual
- [x] 4.2 Implementar create_order(session, user_id, data): atómico con SELECT FOR UPDATE en productos, verificar stock, snapshot precios, snapshot dirección (JSON), calcular total, crear pedido+detalles+historial PENDIENTE
- [x] 4.3 Implementar list_orders(session, user_id, page, size): listado paginado del usuario
- [x] 4.4 Implementar get_order_detail(session, user_id, order_id): detalle completo con ownership

## 5. Pedidos Backend — Router (T5.2e)

- [x] 5.1 Crear router: POST /validate-cart (auth), POST / (CLIENT, 201), GET / (auth, paginado), GET /:id (auth, ownership)
- [x] 5.2 Registrar router en main.py: prefix="/api/v1/pedidos"

## 6. Migraciones (T5.2f)

- [x] 6.1 Agregar imports de Pedido, DetallePedido, HistorialEstadoPedido en alembic/env.py
- [x] 6.2 Generar y aplicar migración

## 7. Checkout Frontend (T5.3)

- [x] 7.1 Crear hooks `src/hooks/usePedidos.ts`: useValidateCart (mutation), useCreatePedido (mutation), usePedidos (query paginado), usePedido (query detalle)
- [x] 7.2 Crear `src/features/store/CheckoutSummary.tsx`: resumen del carrito con items, precios, validación visual (warnings stock/precio)
- [x] 7.3 Crear `src/features/store/AddressSelector.tsx`: lista de direcciones del usuario con radio buttons, default preseleccionada, link a agregar nueva
- [x] 7.4 Crear `src/features/store/PaymentMethodSelector.tsx`: radio buttons con formas de pago disponibles (hardcoded o desde API)
- [x] 7.5 Actualizar `src/pages/CheckoutPage.tsx`: componer Summary + AddressSelector + PaymentMethodSelector + notas + botón confirmar. On success: clearCart, navegar a confirmación
- [x] 7.6 Crear `src/pages/OrderConfirmationPage.tsx`: "Pedido #X creado", estado PENDIENTE, link a Mis Pedidos
- [x] 7.7 Agregar ruta /order-confirmation/:id en router

## 8. Verificación

- [x] 8.1 Verificar validate-cart via curl: stock suficiente, insuficiente, precio cambiado
- [x] 8.2 Verificar crear pedido via curl: atómico, snapshots, historial PENDIENTE
- [x] 8.3 Verificar que stock NO se decrementa al crear pedido (verificar stock antes y después)
- [x] 8.4 Verificar listado de pedidos del usuario
- [x] 8.5 Verificar detalle de pedido con detalles y historial
- [x] 8.6 Verificar TypeScript compila sin errores
