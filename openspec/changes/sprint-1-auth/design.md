## Context

Sprint 0 está completo: Docker, FastAPI, Alembic, stores Zustand, Axios con interceptores, BaseRepository y UoW funcionando. Los `get_current_user()` y `require_role()` son stubs que permiten todo. Este sprint los reemplaza con autenticación JWT real.

Restricciones de la spec (knowledge-base):
- JWT HS256: access 30min, refresh 7d (RN-AU02, RN-AU03)
- bcrypt cost ≥ 12 (RN-AU01) — ya implementado en Sprint 0
- Rotación de refresh token: viejo revocado, nuevo emitido (RN-AU04)
- Replay attack: si se reusa token revocado → revocar TODOS (RN-AU05)
- Rate limiting login: 5/15min por IP (RN-AU06)
- Registro asigna CLIENT automáticamente (RN-AU07)
- Login: respuesta ambigua anti-enumeración (RN-AU08)
- 4 roles: ADMIN, STOCK, PEDIDOS, CLIENT (RN-RB01)
- Último ADMIN no puede degradarse (RN-RB04)

## Goals / Non-Goals

**Goals:**
- Sistema JWT completo: register → login → refresh → logout
- RefreshToken en BD con SHA-256 hash, expiración, revocación
- Detección de replay attack con revocación masiva
- Rate limiting funcional en login (slowapi)
- `get_current_user` y `require_role` conectados a JWT real
- Frontend: formularios de auth con useActionState, hooks TanStack Query
- ProtectedRoute HOC, menú por rol, rutas protegidas

**Non-Goals:**
- Gestión de roles por admin (CRUD usuarios con roles) — Sprint 8 (T8.1)
- Cambio de contraseña / perfil — Sprint 2 (T2.3)
- OAuth / login social
- Email de confirmación / reset password

## Decisions

### D1 — Refresh token opaco (UUID v4) hasheado con SHA-256 en BD

**Decisión:** El refresh token enviado al cliente es un UUID v4 raw. En BD se almacena su SHA-256 hash.
**Alternativa:** JWT como refresh token. Descartada — un JWT es verificable sin BD, lo que impide revocación centralizada.
**Rationale:** Si la BD se compromete, los hashes no sirven para autenticarse. El token real solo lo conoce el cliente.

### D2 — Refresh token en body de request (no cookie HttpOnly)

**Decisión:** El refresh token se envía/recibe en el body JSON, no en cookies.
**Alternativa:** HttpOnly cookie. Mejor para producción real, pero agrega complejidad CSRF y config CORS que no aporta al proyecto académico.
**Rationale:** Simplifica el frontend (Zustand guarda el refresh token). En producción real se migraría a cookie HttpOnly.

### D3 — Replay attack detection: revocar TODOS los tokens del usuario

**Decisión:** Si un refresh token ya revocado se intenta reusar, se revocan TODOS los refresh tokens activos del usuario.
**Rationale:** Es la defensa estándar contra token theft. Si un atacante robó un token y el usuario legítimo lo usó primero (revocándolo), el reuso del atacante dispara la alarma nuclear.

### D4 — Login respuesta ambigua (anti-enumeración)

**Decisión:** Si el email no existe O la contraseña es incorrecta, la respuesta es idéntica: `401 { "detail": "Invalid credentials" }`.
**Rationale:** RN-AU08. Evita que un atacante enumere emails válidos.

### D5 — authStore guarda accessToken + refreshToken + usuario

**Decisión:** Ampliar `authStore` para guardar también el `refreshToken` (string). Se persiste en localStorage junto con el accessToken.
**Alternativa:** Solo persistir accessToken y pedir refreshToken al backend vía cookie. Descartada por D2.
**Rationale:** El interceptor Axios necesita el refreshToken para la renovación automática 401.

### D6 — Frontend auth con useActionState (React 19 pattern)

**Decisión:** Los formularios de login y registro usan `useActionState` como dicta el skill `react19-form-pattern`.
**Alternativa:** useState + handleSubmit. Prohibido por convención del proyecto (CLAUDE.md §9).

### D7 — ProtectedRoute como HOC wrapper

**Decisión:** Implementar un componente `ProtectedRoute` que envuelve rutas y redirige a `/login` si no hay auth, o muestra 403 si el rol no coincide.
**Rationale:** Centraliza la lógica de protección. Las rutas del router se declaran con `<ProtectedRoute roles={["ADMIN"]}>`.

## Risks / Trade-offs

- **[Risk] Refresh token en localStorage es vulnerable a XSS** → Mitigation: Para proyecto académico es aceptable. Documentar que en producción se usaría HttpOnly cookie.
- **[Risk] Rate limiting por IP puede bloquearse con proxies** → Mitigation: slowapi usa `get_remote_address` que lee X-Forwarded-For. Suficiente para el scope.
- **[Trade-off] Detección de replay attack puede cerrar sesión a un usuario legítimo si hay race condition** → Aceptado. Es el comportamiento seguro estándar.
