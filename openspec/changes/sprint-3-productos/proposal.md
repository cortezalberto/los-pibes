## Why

Con categorías e ingredientes completos (Sprint 2), necesitamos el modelo Producto — la entidad central del e-commerce. Los productos tienen relaciones M2M con categorías e ingredientes, stock atómico con SELECT FOR UPDATE, y un endpoint público con filtros y paginación para el catálogo. Sin esto no hay carrito (Sprint 4) ni pedidos (Sprint 5).

Cubre T3.1 (Productos Backend), T3.2 (Catálogo Frontend), T3.3 (Admin Catálogo).

## What Changes

- Modelo `Producto` con precio_base, stock_cantidad, disponible, imagen, soft delete
- Tabla pivot `ProductoCategoria` (M2M Producto↔Categoria)
- Tabla pivot `ProductoIngrediente` (M2M Producto↔Ingrediente, con `es_removible` flag)
- CRUD admin de productos con asociación de categorías e ingredientes
- Gestión de stock atómico (incrementar/decrementar con SELECT FOR UPDATE)
- Endpoint público GET /productos con filtros: categoría, nombre (ILIKE), alérgenos, paginación
- Endpoint público GET /productos/:id con detalle (categorías + ingredientes eager loaded)
- Frontend: CatalogoPage con grid de productos, filtros, ProductoDetail
- Frontend: Admin ProductosCRUD + StockTable

## Capabilities

### New Capabilities
- `productos-backend`: Modelo Producto con M2M, CRUD admin, stock atómico, catálogo público con filtros
- `catalogo-frontend`: Página pública de catálogo con grid, filtros, detalle de producto
- `admin-productos-ui`: CRUD admin de productos + gestión de stock

### Modified Capabilities

(Ninguna.)

## Impact

- **Backend:** `app/modules/productos/` completo (model, schemas, repo, service, router)
- **Frontend:** `src/features/store/CatalogoGrid`, `src/features/admin/ProductosCRUD`, `src/features/admin/StockTable`, hooks, pages
- **APIs:** CRUD /api/v1/productos, GET público con filtros, PATCH stock
- **Migraciones:** 3 tablas (producto, producto_categoria, producto_ingrediente)
- **Criterios:** Progresivo CE-08
