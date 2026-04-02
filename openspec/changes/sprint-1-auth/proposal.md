## Why

Food Store tiene cimientos (Sprint 0) pero cero seguridad — los stubs de `get_current_user` y `require_role` permiten todo. Sin autenticación real, ningún endpoint protegido puede construirse, ningún rol puede verificarse, y el frontend no puede distinguir usuarios. Este sprint implementa el sistema completo de autenticación JWT con doble token, RBAC con 4 roles, y la capa frontend de login/registro/navegación protegida. Es prerequisito de TODOS los sprints posteriores (T1.1 → T2.x → T8.x).

## What Changes

- Modelo `RefreshToken` en BD con hash SHA-256, expiración 7 días, y revocación
- Endpoint `POST /api/v1/auth/register` — registro con asignación automática de rol CLIENT
- Endpoint `POST /api/v1/auth/login` — JWT access (30min) + refresh (7d), respuesta ambigua
- Endpoint `POST /api/v1/auth/refresh` — rotación de refresh token, detección de replay attack
- Endpoint `POST /api/v1/auth/logout` — revocación del refresh token
- Rate limiting en login: 5 intentos / 15 min por IP (slowapi)
- `get_current_user()` real: extrae y valida JWT del header Authorization
- `require_role()` real: verifica roles del usuario contra la lista requerida
- `app/core/security.py` ampliado: funciones JWT `create_access_token()`, `create_refresh_token()`, `decode_token()`
- Frontend: `LoginForm`, `RegisterForm` con `useActionState` (React 19 pattern)
- Frontend: hooks `useLogin`, `useRegister`, `useMe` con TanStack Query
- Frontend: `ProtectedRoute` HOC con guards por auth y por rol
- Frontend: menú de navegación adaptado según rol del usuario
- Frontend: router actualizado con rutas protegidas y lazy loading
- Frontend: interceptor Axios conectado a auth real (refresh token storage)

## Capabilities

### New Capabilities
- `auth-backend`: Registro, login, refresh, logout — JWT HS256 doble token con RBAC middleware
- `auth-frontend`: Formularios de auth, hooks TanStack Query, integración con authStore
- `navigation-guards`: ProtectedRoute HOC, menú por rol, router con guards de auth y rol

### Modified Capabilities
- `base-patterns`: Reemplazar stubs de `get_current_user` y `require_role` con implementación real JWT
- `http-layer`: Conectar interceptor Axios con refresh token real almacenado en authStore

## Impact

- **Backend:** `app/modules/auth/` completo (model, schemas, repository, service, router), `app/core/security.py` ampliado, `app/dependencies.py` reescrito
- **Frontend:** `src/features/auth/`, `src/hooks/useAuth.ts`, `src/app/router.tsx` actualizado
- **APIs nuevas:** 4 endpoints bajo `/api/v1/auth/`
- **Migración:** Nueva tabla `refresh_token`
- **Seguridad:** Todas las rutas protegidas empiezan a requerir JWT real
- **Criterios satisfechos:** Parcial de CE-08 (Swagger con endpoints de auth)
