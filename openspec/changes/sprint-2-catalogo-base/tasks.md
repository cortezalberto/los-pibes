## 1. Categorías Backend (T2.1)

- [x] 1.1 Crear modelo `Categoria` en `app/modules/categorias/model.py`: id, nombre, descripcion, imagen, padre_id FK self-ref, creado_en, actualizado_en, eliminado_en
- [x] 1.2 Crear `app/modules/categorias/schemas.py`: CategoriaCreate, CategoriaUpdate, CategoriaResponse (con children nested), CategoriaListResponse
- [x] 1.3 Crear `app/modules/categorias/repository.py`: CRUD + CTE recursivo para árbol + buscar por nombre+padre (uniqueness)
- [x] 1.4 Crear `app/modules/categorias/service.py`: create (validar nombre único per parent, anti-ciclos), update, soft_delete, get_tree (CTE)
- [x] 1.5 Crear `app/modules/categorias/router.py`: GET / (público, árbol), GET /:id, POST / (ADMIN/STOCK), PATCH /:id (ADMIN/STOCK), DELETE /:id (ADMIN/STOCK)
- [x] 1.6 Registrar router de categorías en main.py

## 2. Ingredientes Backend (T2.2)

- [x] 2.1 Crear modelo `Ingrediente` en `app/modules/ingredientes/model.py`: id, nombre UQ, descripcion, es_alergeno, creado_en, actualizado_en, eliminado_en
- [x] 2.2 Crear `app/modules/ingredientes/schemas.py`: IngredienteCreate, IngredienteUpdate, IngredienteResponse
- [x] 2.3 Crear `app/modules/ingredientes/repository.py`: CRUD + filtro por es_alergeno
- [x] 2.4 Crear `app/modules/ingredientes/service.py`: create (validar nombre único), update, soft_delete, list (con filtro)
- [x] 2.5 Crear `app/modules/ingredientes/router.py`: GET / (público, filtro ?es_alergeno), GET /:id, POST / (ADMIN/STOCK), PATCH /:id (ADMIN/STOCK), DELETE /:id (ADMIN/STOCK)
- [x] 2.6 Registrar router de ingredientes en main.py

## 3. Perfil Cliente Backend (T2.3a)

- [x] 3.1 Crear `app/modules/usuarios/schemas.py`: PerfilResponse, PerfilUpdate (nombre?, apellido?, telefono?), CambioPasswordRequest (current_password, new_password min 8)
- [x] 3.2 Crear `app/modules/usuarios/service.py`: get_profile, update_profile, change_password (verificar actual, hash nueva, revocar refresh tokens)
- [x] 3.3 Crear `app/modules/usuarios/router.py`: GET /me, PATCH /me, PATCH /me/password (todos requieren auth)
- [x] 3.4 Registrar router de usuarios en main.py

## 4. Migraciones (T2.1+T2.2)

- [x] 4.1 Agregar imports de Categoria e Ingrediente en alembic/env.py
- [x] 4.2 Generar y aplicar migración: `alembic revision --autogenerate -m "categorias_ingredientes"`

## 5. Categorías + Ingredientes Frontend (T2.4)

- [x] 5.1 Crear hooks `src/hooks/useCategorias.ts`: useCategoriasTree (query público), useCreateCategoria, useUpdateCategoria, useDeleteCategoria (mutations admin)
- [x] 5.2 Crear hooks `src/hooks/useIngredientes.ts`: useIngredientes (query con filtro), useCreateIngrediente, useUpdateIngrediente, useDeleteIngrediente
- [x] 5.3 Crear `src/features/admin/CategoriasCRUD.tsx`: tabla, modal form (useActionState), delete confirm, parent selector
- [x] 5.4 Crear `src/features/admin/IngredientesCRUD.tsx`: tabla con badge alérgeno, modal form, delete confirm
- [x] 5.5 Crear `src/pages/admin/CategoriasPage.tsx` y `src/pages/admin/IngredientesPage.tsx`
- [x] 5.6 Agregar rutas admin protegidas en router: /admin/categorias, /admin/ingredientes

## 6. Perfil Cliente Frontend (T2.3b)

- [x] 6.1 Crear hooks `src/hooks/useProfile.ts`: useProfile (query), useUpdateProfile (mutation), useChangePassword (mutation)
- [x] 6.2 Crear `src/features/auth/ProfileForm.tsx`: editar nombre/apellido/teléfono con useActionState
- [x] 6.3 Crear `src/features/auth/ChangePasswordForm.tsx`: current + new password con useActionState
- [x] 6.4 Crear `src/pages/PerfilPage.tsx`: ProfileForm + ChangePasswordForm
- [x] 6.5 Agregar ruta protegida /perfil en router

## 7. Verificación

- [x] 7.1 Verificar CRUD categorías via Swagger (create root, create child, get tree, anti-ciclo)
- [x] 7.2 Verificar CRUD ingredientes via Swagger (create, create alérgeno, filtrar por alérgeno)
- [x] 7.3 Verificar perfil via Swagger (get /me, update, change password con contraseña actual correcta e incorrecta)
- [x] 7.4 Verificar TypeScript frontend compila sin errores
- [x] 7.5 Verificar rutas admin protegidas en frontend
