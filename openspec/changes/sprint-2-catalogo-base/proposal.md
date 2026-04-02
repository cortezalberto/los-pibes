## Why

Con auth completo (Sprint 1), necesitamos las entidades base del catálogo: categorías jerárquicas e ingredientes (con flag alérgeno). Estas son dependencias duras de Productos (Sprint 3) — los M2M ProductoCategoria y ProductoIngrediente no pueden existir sin las tablas padre. Además, el perfil del cliente (ver/editar datos, cambiar contraseña) es independiente del catálogo y puede implementarse en paralelo.

Este sprint cubre T2.1 (Categorías Backend), T2.2 (Ingredientes Backend), T2.3 (Perfil Cliente), T2.4 (Categorías+Ingredientes Frontend).

## What Changes

- Modelo `Categoria` con self-referencia jerárquica (padre_id FK → categoria.id)
- CRUD backend categorías con CTE recursivo para árbol, validación anti-ciclos, soft delete condicionado
- Modelo `Ingrediente` con flag `es_alergeno`, CRUD backend con filtro por alérgenos
- Endpoints admin protegidos por rol ADMIN/STOCK para categorías e ingredientes
- Endpoint público GET categorías (árbol) e ingredientes
- Perfil cliente: ver datos, editar nombre/teléfono, cambiar contraseña con verificación de contraseña actual
- Frontend admin: CRUDs de categorías e ingredientes con react19-form-pattern y admin-crud-page
- Frontend público: árbol de categorías para navegación del catálogo
- Migraciones Alembic para tablas categoria e ingrediente

## Capabilities

### New Capabilities
- `categorias`: CRUD completo de categorías jerárquicas con CTE recursivo y validación
- `ingredientes`: CRUD completo de ingredientes con filtro por alérgeno
- `perfil-cliente`: Ver/editar perfil y cambio de contraseña
- `admin-catalogo-ui`: CRUDs admin para categorías e ingredientes

### Modified Capabilities

(Ninguna capability previa modificada.)

## Impact

- **Backend:** `app/modules/categorias/` y `app/modules/ingredientes/` completos, `app/modules/usuarios/` con endpoints de perfil
- **Frontend:** `src/features/admin/CategoriasCRUD`, `src/features/admin/IngredientesCRUD`, `src/features/auth/ProfileForm`
- **APIs nuevas:** CRUD /api/v1/categorias, CRUD /api/v1/ingredientes, GET/PATCH /api/v1/usuarios/me, PATCH /api/v1/usuarios/me/password
- **Migraciones:** 2 nuevas tablas (categoria, ingrediente)
- **Criterios:** Progresivo CE-08 (más endpoints en Swagger)
