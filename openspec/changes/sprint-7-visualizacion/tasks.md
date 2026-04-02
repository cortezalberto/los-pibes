## 1. Mis Pedidos Frontend (T7.1)

- [x] 1.1 Crear `src/shared/components/HistorialTimeline.tsx`: timeline vertical con badges de estado, timestamp, actor, comentario
- [x] 1.2 Crear `src/features/pedidos/PedidosList.tsx`: tabla paginada con id, estado badge, total, fecha, item count. Filtro por estado dropdown
- [x] 1.3 Crear `src/features/pedidos/PedidoDetail.tsx`: header + dirección snapshot + items table + HistorialTimeline + botón cancelar si PENDIENTE
- [x] 1.4 Actualizar `src/pages/MisPedidosPage.tsx`: usar PedidosList
- [x] 1.5 Crear `src/pages/PedidoDetailPage.tsx`: usar PedidoDetail con usePedido hook
- [x] 1.6 Agregar ruta /mis-pedidos/:id protegida en router
- [x] 1.7 Hook useCancelMyOrder en usePedidos (mutation PATCH /pedidos/:id/cancelar para el cliente)

## 2. Feedback UX (T7.2)

- [x] 2.1 Mejorar OrderConfirmationPage: mensajes claros por forma de pago, link a /mis-pedidos/:id
- [x] 2.2 Verificar que toasts de error/success son descriptivos en todo el flujo
- [x] 2.3 Verificar PaymentResultPage muestra info útil y links de navegación

## 3. Verificación

- [x] 3.1 Verificar MisPedidosPage muestra listado con filtro por estado
- [x] 3.2 Verificar PedidoDetailPage con snapshots e historial timeline
- [x] 3.3 Verificar cliente puede cancelar pedido PENDIENTE desde detail
- [x] 3.4 Verificar TypeScript compila sin errores
