## 1. Productos Backend — Modelos (T3.1a)

- [x] 1.1 Crear modelo `Producto` en `app/modules/productos/model.py`: id, nombre(200), descripcion(TEXT), imagen(500), precio_base NUMERIC(10,2), stock_cantidad INT default 0, disponible BOOL default true, creado_en, actualizado_en, eliminado_en
- [x] 1.2 Crear tabla pivot `ProductoCategoria` en el mismo archivo: producto_id FK, categoria_id FK, PK compuesta
- [x] 1.3 Crear tabla pivot `ProductoIngrediente`: producto_id FK, ingrediente_id FK, es_removible BOOL default true, PK compuesta
- [x] 1.4 Agregar Relationships en Producto: categorias (via ProductoCategoria), ingredientes (via ProductoIngrediente)

## 2. Productos Backend — Schemas (T3.1b)

- [x] 2.1 Crear schemas: ProductoCreate (nombre, descripcion?, imagen?, precio_base, stock_cantidad, disponible?, categoria_ids: list[int], ingredientes: list[{ingrediente_id, es_removible}])
- [x] 2.2 ProductoUpdate (todos opcionales), ProductoResponse (con categorias e ingredientes anidados)
- [x] 2.3 StockUpdateRequest (cantidad: int), PaginatedProductoResponse (items, total, page, size, pages)

## 3. Productos Backend — Repository y Service (T3.1c)

- [x] 3.1 Crear repository: get_by_id (eager load), list_paginated (filtros: categoria_id, nombre ILIKE, excluir_alergenos, page, size), create, update, soft_delete
- [x] 3.2 Implementar stock atómico: get_for_update (SELECT FOR UPDATE), update_stock (validar no negativo)
- [x] 3.3 Crear service: create (con M2M sync), update (con M2M re-sync), delete, list_catalog, get_detail, adjust_stock

## 4. Productos Backend — Router (T3.1d)

- [x] 4.1 Crear router: GET / (público, filtros+paginación), GET /:id (público), POST / (ADMIN/STOCK, 201), PATCH /:id (ADMIN/STOCK), DELETE /:id (ADMIN/STOCK, 204)
- [x] 4.2 Endpoint PATCH /:id/stock (ADMIN/STOCK): ajuste atómico de stock
- [x] 4.3 Registrar router en main.py

## 5. Migraciones (T3.1e)

- [x] 5.1 Agregar imports de Producto, ProductoCategoria, ProductoIngrediente en alembic/env.py
- [x] 5.2 Generar y aplicar migración: `alembic revision --autogenerate -m "productos"`

## 6. Catálogo Frontend (T3.2)

- [x] 6.1 Crear hooks `src/hooks/useProductos.ts`: useProductos (query paginada con filtros), useProducto (detalle por id), useCreateProducto, useUpdateProducto, useDeleteProducto, useAdjustStock
- [x] 6.2 Crear `src/features/store/CatalogoGrid.tsx`: grid responsive de productos con cards (imagen, nombre, precio, stock badge, add-to-cart button disabled si agotado)
- [x] 6.3 Crear `src/features/store/CatalogoFilters.tsx`: dropdown categoría, input búsqueda (debounce 300ms), toggle excluir alérgenos
- [x] 6.4 Crear `src/features/store/ProductoDetail.tsx`: modal/page con info completa, categorías, ingredientes con badge alérgeno + badge removible
- [x] 6.5 Crear `src/shared/components/Pagination.tsx`: componente reutilizable prev/next/pages
- [x] 6.6 Actualizar `src/pages/CatalogoPage.tsx`: componer CatalogoFilters + CatalogoGrid + Pagination + ProductoDetail modal

## 7. Admin Productos Frontend (T3.3)

- [x] 7.1 Crear `src/features/admin/ProductosCRUD.tsx`: tabla con create/edit form (multi-select categorías, multi-select ingredientes con checkbox es_removible), delete confirm
- [x] 7.2 Crear `src/features/admin/StockTable.tsx`: tabla de stock con botones +/- y input directo, usa useAdjustStock
- [x] 7.3 Crear `src/pages/admin/ProductosPage.tsx`: tabs o secciones ProductosCRUD + StockTable
- [x] 7.4 Agregar ruta /admin/productos protegida en router + link en Navbar

## 8. Verificación

- [x] 8.1 Verificar create producto con categorías e ingredientes via curl
- [x] 8.2 Verificar GET /productos con filtros (categoría, nombre, alérgenos) y paginación
- [x] 8.3 Verificar GET /productos/:id con eager loading de asociaciones
- [x] 8.4 Verificar PATCH /productos/:id/stock atómico (incremento, decremento, error por stock insuficiente)
- [x] 8.5 Verificar TypeScript compila sin errores
- [x] 8.6 Verificar catálogo frontend muestra grid con filtros
