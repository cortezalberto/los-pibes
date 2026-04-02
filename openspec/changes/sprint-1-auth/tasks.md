## 1. Auth Backend — Modelos y Security (T1.1a)

- [x] 1.1 Crear modelo `RefreshToken` en `app/modules/auth/model.py`: id, token_hash CHAR(64) UQ, usuario_id FK, expires_at, revoked_at NULL, creado_en
- [x] 1.2 Ampliar `app/core/security.py`: funciones `create_access_token(data, expires_delta)`, `create_refresh_token()` (UUID v4), `decode_access_token(token)`, `hash_token(token)` (SHA-256)
- [x] 1.3 Generar y aplicar migración Alembic: `alembic revision --autogenerate -m "refresh_token"`

## 2. Auth Backend — Schemas y Repository (T1.1b)

- [x] 2.1 Crear `app/modules/auth/schemas.py`: `RegisterRequest` (nombre, apellido, email: EmailStr, password: min 8), `LoginRequest` (email, password), `RefreshRequest` (refresh_token), `TokenResponse` (access_token, refresh_token, token_type), `UsuarioResponse` (id, nombre, apellido, email, roles)
- [x] 2.2 Crear `app/modules/auth/repository.py`: `RefreshTokenRepository` (create, find_by_hash, revoke, revoke_all_for_user), `UsuarioRepository` (find_by_email, create_with_role)

## 3. Auth Backend — Service (T1.1c)

- [x] 3.1 Crear `app/modules/auth/service.py`: `register()` — validar email único, crear usuario, asignar CLIENT, generar tokens
- [x] 3.2 Implementar `login()` — buscar por email, verificar password, verificar activo, generar tokens. Respuesta ambigua en error.
- [x] 3.3 Implementar `refresh()` — buscar token por hash, verificar no revocado, verificar no expirado, detectar replay attack (revocar todos si revocado), revocar viejo, crear nuevo par
- [x] 3.4 Implementar `logout()` — revocar refresh token por hash

## 4. Auth Backend — Router y Rate Limiting (T1.1d)

- [x] 4.1 Crear `app/modules/auth/router.py`: `POST /register` (201), `POST /login` (200), `POST /refresh` (200), `POST /logout` (200, requires auth)
- [x] 4.2 Aplicar rate limiting en login: `@limiter.limit("5/15minutes")` con slowapi
- [x] 4.3 Registrar auth router en `main.py`: `app.include_router(auth_router, prefix="/api/v1/auth", tags=["auth"])`

## 5. Auth Backend — Dependencies Reales (T1.1e)

- [x] 5.1 Reescribir `app/dependencies.py`: `get_current_user()` extrae JWT del header Authorization, decodifica con python-jose, busca usuario en BD, retorna con roles
- [x] 5.2 Reescribir `require_role(roles)`: verifica que el usuario tiene al menos uno de los roles requeridos, raise 403 si no

## 6. Auth Frontend — authStore y Axios (T1.2a)

- [x] 6.1 Ampliar `authStore`: agregar `refreshToken` al state y persist, actualizar `login()`, `updateTokens()` y `logout()` para manejar ambos tokens
- [x] 6.2 Actualizar interceptor Axios en `src/shared/api/axios.ts`: enviar `{ refresh_token }` real desde authStore en el interceptor 401, verificar que refreshToken existe antes de intentar refresh

## 7. Auth Frontend — Hooks y Forms (T1.2b)

- [x] 7.1 Crear `src/hooks/useAuth.ts`: `useLogin()` (mutation → POST /auth/login), `useRegister()` (mutation → POST /auth/register), `useLogout()` (mutation → POST /auth/logout), `useMe()` (query → GET /auth/me si se implementa, o derivar de authStore)
- [x] 7.2 Crear `src/features/auth/LoginForm.tsx` con useActionState: email, password, submit, error display, redirect post-login
- [x] 7.3 Crear `src/features/auth/RegisterForm.tsx` con useActionState: nombre, apellido, email, password, confirmPassword, validación client-side
- [x] 7.4 Actualizar `src/pages/LoginPage.tsx` para usar LoginForm
- [x] 7.5 Actualizar `src/pages/RegisterPage.tsx` para usar RegisterForm

## 8. Navigation Guards (T1.3)

- [x] 8.1 Crear `src/features/auth/ProtectedRoute.tsx`: HOC que verifica auth (redirect a /login) y roles (muestra 403)
- [x] 8.2 Crear `src/features/auth/Navbar.tsx`: menú adaptado por rol (CLIENT vs ADMIN vs unauthenticated)
- [x] 8.3 Actualizar `src/app/router.tsx`: envolver rutas protegidas con ProtectedRoute, agregar Layout con Navbar
- [x] 8.4 Crear `src/app/Layout.tsx`: Navbar + Outlet para rutas anidadas

## 9. Verificación

- [x] 9.1 Verificar registro via Swagger: POST /api/v1/auth/register → 201 con tokens
- [x] 9.2 Verificar login via Swagger: POST /api/v1/auth/login → 200 con tokens y usuario
- [x] 9.3 Verificar refresh via Swagger: POST /api/v1/auth/refresh → 200 con nuevos tokens
- [x] 9.4 Verificar logout via Swagger: POST /api/v1/auth/logout → 200
- [x] 9.5 Verificar replay attack: usar refresh token revocado → 401 + todos revocados
- [x] 9.6 Verificar rate limiting: 6 logins fallidos → 429
- [x] 9.7 Verificar frontend: login → redirect a catálogo, menú muestra opciones de rol
- [x] 9.8 Verificar ProtectedRoute: acceso a /admin sin ADMIN → redirect o 403
