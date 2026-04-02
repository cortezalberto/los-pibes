## ADDED Requirements

### Requirement: Axios instance with base URL
The system SHALL provide `src/shared/api/axios.ts` with an Axios instance configured with `baseURL` from `VITE_API_URL` environment variable, `Content-Type: application/json`, and `withCredentials: true`.

#### Scenario: Base URL from environment
- **WHEN** `VITE_API_URL=http://localhost:8000` is set
- **THEN** all requests from the Axios instance SHALL be prefixed with `http://localhost:8000`

### Requirement: Request interceptor attaches Bearer token
The system SHALL add a request interceptor that reads `accessToken` from `authStore.getState()` (outside React) and attaches it as `Authorization: Bearer <token>` header on every request. If no token exists, the header SHALL be omitted.

#### Scenario: Authenticated request
- **WHEN** a request is made while `authStore` has a valid `accessToken`
- **THEN** the `Authorization` header SHALL be `Bearer <token>`

#### Scenario: Unauthenticated request
- **WHEN** a request is made while `authStore.accessToken` is null
- **THEN** no `Authorization` header SHALL be present

### Requirement: Response interceptor handles 401 with transparent refresh
The system SHALL add a response interceptor that, upon receiving HTTP 401: (1) attempts to refresh the token by calling `POST /api/v1/auth/refresh`, (2) if successful, updates `authStore` with new tokens and retries the original request, (3) if refresh fails, calls `authStore.logout()` and redirects to `/login`.

#### Scenario: Transparent token refresh
- **WHEN** an API call receives 401 and a valid refresh token exists
- **THEN** the system SHALL refresh the token and retry the original request without user interaction

#### Scenario: Refresh failure triggers logout
- **WHEN** an API call receives 401 and the refresh attempt also fails
- **THEN** `authStore.logout()` SHALL be called and the user SHALL be redirected to `/login`

#### Scenario: Concurrent 401s share single refresh
- **WHEN** multiple API calls receive 401 simultaneously
- **THEN** only ONE refresh request SHALL be made, and all waiting requests SHALL retry after it completes
