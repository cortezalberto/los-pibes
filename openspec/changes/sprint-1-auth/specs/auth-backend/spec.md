## ADDED Requirements

### Requirement: RefreshToken model
The system SHALL store refresh tokens in a `refresh_token` table with fields: `id` (BIGSERIAL PK), `token_hash` (CHAR(64) UQ NN — SHA-256), `usuario_id` (FK→Usuario NN), `expires_at` (TIMESTAMPTZ NN), `revoked_at` (TIMESTAMPTZ NULL), `creado_en` (TIMESTAMPTZ NN).

#### Scenario: Token stored as hash
- **WHEN** a refresh token is created
- **THEN** only its SHA-256 hash SHALL be stored in the database, never the raw token

### Requirement: User registration
The system SHALL provide `POST /api/v1/auth/register` accepting `{ nombre, apellido, email, password }`. It SHALL validate email uniqueness, hash the password with bcrypt cost ≥ 12, create the user, assign the CLIENT role automatically, and return a token pair.

#### Scenario: Successful registration
- **WHEN** a valid registration request is made with a new email
- **THEN** the user SHALL be created with role CLIENT, and the response SHALL be HTTP 201 with `{ access_token, refresh_token, token_type: "bearer" }`

#### Scenario: Duplicate email
- **WHEN** a registration request is made with an already registered email
- **THEN** the response SHALL be HTTP 409 with `{ "detail": "Email already registered" }`

#### Scenario: Password validation
- **WHEN** a registration request has a password shorter than 8 characters
- **THEN** the response SHALL be HTTP 422 with validation error on the password field

### Requirement: User login
The system SHALL provide `POST /api/v1/auth/login` accepting `{ email, password }`. It SHALL verify credentials and return a token pair. The error response SHALL be ambiguous (same message for wrong email and wrong password) per RN-AU08.

#### Scenario: Successful login
- **WHEN** valid email and password are provided
- **THEN** the response SHALL be HTTP 200 with `{ access_token, refresh_token, token_type, usuario }` where usuario includes id, nombre, apellido, email, and roles

#### Scenario: Invalid credentials (wrong email or password)
- **WHEN** email does not exist OR password is incorrect
- **THEN** the response SHALL be HTTP 401 with `{ "detail": "Invalid credentials" }` (identical in both cases)

#### Scenario: Inactive user
- **WHEN** a user with `activo=false` attempts to login
- **THEN** the response SHALL be HTTP 401 with `{ "detail": "Invalid credentials" }`

### Requirement: Token refresh with rotation
The system SHALL provide `POST /api/v1/auth/refresh` accepting `{ refresh_token }`. It SHALL validate the token, revoke it, issue a new pair, and store the new refresh token hash.

#### Scenario: Successful refresh
- **WHEN** a valid, non-expired, non-revoked refresh token is provided
- **THEN** the old token SHALL be revoked, a new token pair SHALL be issued, and the response SHALL be HTTP 200 with `{ access_token, refresh_token, token_type }`

#### Scenario: Expired refresh token
- **WHEN** an expired refresh token is provided
- **THEN** the response SHALL be HTTP 401 with `{ "detail": "Token expired" }`

#### Scenario: Replay attack detection
- **WHEN** a refresh token that has already been revoked is provided
- **THEN** ALL refresh tokens for that user SHALL be revoked and the response SHALL be HTTP 401 with `{ "detail": "Token reuse detected" }`

### Requirement: Logout
The system SHALL provide `POST /api/v1/auth/logout` (requires auth). It SHALL revoke the current refresh token.

#### Scenario: Successful logout
- **WHEN** an authenticated user sends `{ refresh_token }` to logout
- **THEN** the refresh token SHALL be revoked (revoked_at set) and response SHALL be HTTP 200

### Requirement: Rate limiting on login
The system SHALL limit login attempts to 5 per IP per 15-minute window using slowapi.

#### Scenario: Rate limit exceeded
- **WHEN** more than 5 login attempts are made from the same IP in 15 minutes
- **THEN** the response SHALL be HTTP 429 Too Many Requests

### Requirement: JWT access token structure
Access tokens SHALL be JWT HS256 with payload: `{ sub: userId, email, roles: string[], exp }`. Duration SHALL be configurable via `ACCESS_TOKEN_EXPIRE_MINUTES` (default 30).

#### Scenario: Token payload
- **WHEN** a JWT access token is decoded
- **THEN** it SHALL contain `sub` (user ID as string), `email`, `roles` (list of role codes), and `exp`
