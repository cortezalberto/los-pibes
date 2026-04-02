## ADDED Requirements

### Requirement: Login form with useActionState
The system SHALL provide a `LoginForm` component using React 19 `useActionState` pattern. It SHALL collect email and password, submit to the login API, and on success store tokens in authStore and redirect to `/catalogo`.

#### Scenario: Successful login
- **WHEN** the user submits valid credentials
- **THEN** tokens SHALL be stored in authStore, the user SHALL be redirected to `/catalogo`

#### Scenario: Invalid credentials
- **WHEN** the API returns 401
- **THEN** the form SHALL display "Credenciales inválidas" without differentiating the error

#### Scenario: Rate limited
- **WHEN** the API returns 429
- **THEN** the form SHALL display "Demasiados intentos. Intenta en 15 minutos."

### Requirement: Register form with useActionState
The system SHALL provide a `RegisterForm` component using React 19 `useActionState` pattern. It SHALL collect nombre, apellido, email, password, and confirmPassword. On success, store tokens and redirect.

#### Scenario: Successful registration
- **WHEN** the user submits valid data with matching passwords
- **THEN** the account SHALL be created, tokens stored, and user redirected to `/catalogo`

#### Scenario: Password mismatch
- **WHEN** password and confirmPassword do not match
- **THEN** the form SHALL show a client-side error before submitting

#### Scenario: Email already registered
- **WHEN** the API returns 409
- **THEN** the form SHALL display "Este email ya está registrado"

### Requirement: useAuth hooks
The system SHALL provide custom hooks in `src/hooks/useAuth.ts`: `useLogin()` (mutation), `useRegister()` (mutation), `useLogout()` (mutation), `useMe()` (query — fetches current user profile).

#### Scenario: useLogin updates authStore
- **WHEN** `useLogin` mutation succeeds
- **THEN** `authStore.login()` SHALL be called with the token pair and user data

#### Scenario: useLogout clears state
- **WHEN** `useLogout` mutation succeeds
- **THEN** `authStore.logout()` SHALL be called and user redirected to `/login`

### Requirement: authStore extended with refreshToken
The system SHALL extend `authStore` to also store `refreshToken` (string | null) with persistence. The `login()` action SHALL accept and store both tokens. The `updateTokens()` action SHALL update both tokens.

#### Scenario: Both tokens persisted
- **WHEN** the user logs in
- **THEN** both `accessToken` and `refreshToken` SHALL be persisted in localStorage
