## MODIFIED Requirements

### Requirement: Response interceptor handles 401 with transparent refresh
The system SHALL add a response interceptor that, upon receiving HTTP 401: (1) attempts to refresh the token by calling `POST /api/v1/auth/refresh` **with the refreshToken from authStore**, (2) if successful, updates `authStore` with new tokens (both access and refresh) and retries the original request, (3) if refresh fails, calls `authStore.logout()` and redirects to `/login`.

#### Scenario: Transparent token refresh with real refresh token
- **WHEN** an API call receives 401 and authStore has a valid refreshToken
- **THEN** the system SHALL send `{ refresh_token }` to `/api/v1/auth/refresh`, store both new tokens, and retry the original request

#### Scenario: No refresh token available
- **WHEN** an API call receives 401 and authStore.refreshToken is null
- **THEN** `authStore.logout()` SHALL be called immediately without attempting refresh
