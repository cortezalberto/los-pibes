## 1. Carrito Frontend — cartStore completado (T4.1a)

- [x] 1.1 Revisar y completar `cartStore`: asegurar que addItem compara producto_id + JSON.stringify(exclusiones) para acumular, que removeItem acepta un index (no solo producto_id) para diferenciar personalizaciones, que updateQuantity filtra por index
- [x] 1.2 Agregar acciones: `getItemCount()` derivado (suma de cantidades), `getSubtotal(index)` derivado
- [x] 1.3 Verificar que clearCart resetea a EMPTY_ITEMS y que el store persiste correctamente

## 2. Carrito Frontend — CartDrawer UI (T4.1b)

- [x] 2.1 Crear `src/features/store/CartDrawer.tsx`: sidebar drawer (right side, overlay), lista de items con nombre + exclusiones + precio + cantidad +/- + remove, subtotal por item, total general
- [x] 2.2 Botón "Vaciar carrito" con modal de confirmación
- [x] 2.3 Botón "Ir al checkout" que navega a /checkout si auth, o a /login si no auth
- [x] 2.4 Agregar cart icon con badge (totalItems) en Navbar, click toggles CartDrawer via uiStore.toggleCart

## 3. Direcciones Backend (T4.2a)

- [x] 3.1 Crear modelo `DireccionEntrega` en `app/modules/direcciones/model.py`: id, usuario_id FK, alias, calle, numero, piso, departamento, ciudad, codigo_postal, referencia, es_predeterminada, creado_en, actualizado_en, eliminado_en
- [x] 3.2 Crear `app/modules/direcciones/schemas.py`: DireccionCreate, DireccionUpdate, DireccionResponse
- [x] 3.3 Crear `app/modules/direcciones/repository.py`: CRUD filtrado por usuario_id, set_default atómico
- [x] 3.4 Crear `app/modules/direcciones/service.py`: create, update, delete, list (por usuario), set_default (atomic)
- [x] 3.5 Crear `app/modules/direcciones/router.py`: GET / (list), GET /:id, POST /, PATCH /:id, DELETE /:id, PATCH /:id/predeterminada — todos con auth + ownership check
- [x] 3.6 Registrar router en main.py
- [x] 3.7 Agregar import DireccionEntrega en alembic/env.py, generar y aplicar migración

## 4. Direcciones Frontend (T4.2b)

- [x] 4.1 Crear hooks `src/hooks/useDirecciones.ts`: useDirecciones (list), useCreateDireccion, useUpdateDireccion, useDeleteDireccion, useSetDefault
- [x] 4.2 Crear `src/features/auth/DireccionesManager.tsx`: lista de direcciones con badge predeterminada, crear/editar form (useActionState), delete, botón "Hacer predeterminada"
- [x] 4.3 Agregar DireccionesManager al PerfilPage o como sección aparte

## 5. Verificación

- [x] 5.1 Verificar cartStore: addItem acumula, personalización crea item separado, persist funciona
- [x] 5.2 Verificar CartDrawer: se abre, muestra items, cantidades editables, total correcto, checkout navega
- [x] 5.3 Verificar CRUD direcciones via curl (create, list, update, delete, set default)
- [x] 5.4 Verificar ownership: usuario no puede ver dirección de otro
- [x] 5.5 Verificar TypeScript compila sin errores
