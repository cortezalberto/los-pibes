## Why

Con carrito y direcciones completos (Sprint 4), el usuario puede llenar su carrito y tener direcciones de entrega, pero no puede concretar una compra. Este sprint implementa el flujo completo de creación de pedido: validaciones pre-checkout (stock y precios en tiempo real), creación atómica del pedido con UoW (snapshots inmutables de precios y dirección), y el frontend de checkout con resumen y confirmación. Es prerequisito del sistema de pagos (Sprint 6).

Cubre T5.1 (Validaciones Pre-Checkout), T5.2 (Crear Pedido Backend), T5.3 (Checkout Frontend).

## What Changes

- Modelos `Pedido`, `DetallePedido`, `HistorialEstadoPedido` en BD
- Endpoint de validación pre-checkout: verificar stock y precios actualizados vs carrito
- Creación atómica de pedido con UoW: SELECT FOR UPDATE en stock, snapshots de precio y dirección, historial inicial PENDIENTE
- Endpoint GET /pedidos/:id con detalle completo (detalles + historial)
- Endpoint GET /pedidos (listado del usuario autenticado con paginación)
- Frontend: CheckoutPage con selección de dirección, forma de pago, resumen del carrito, confirmación
- Vaciar carrito post-checkout exitoso

## Capabilities

### New Capabilities
- `pre-checkout`: Validación de stock y precios en tiempo real antes de crear pedido
- `pedidos-backend`: Crear pedido atómico con UoW, snapshots, historial de estados
- `checkout-frontend`: Página de checkout con flujo completo hasta confirmación

### Modified Capabilities

(Ninguna.)

## Impact

- **Backend:** `app/modules/pedidos/` completo (model, schemas, repo, service, router)
- **Frontend:** CheckoutPage, hooks usePedidos, integración con cartStore y direcciones
- **APIs:** POST /api/v1/pedidos/validate-cart, POST /api/v1/pedidos, GET /api/v1/pedidos, GET /api/v1/pedidos/:id
- **Migraciones:** 3 tablas (pedido, detalle_pedido, historial_estado_pedido)
- **Criterios:** Parcial CE-10 (UoW correcto)
