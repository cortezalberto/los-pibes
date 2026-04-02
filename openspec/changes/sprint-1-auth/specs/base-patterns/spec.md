## MODIFIED Requirements

### Requirement: Auth dependency stubs
The system SHALL provide `app/dependencies.py` with `get_current_user()` and `require_role(roles: list[str])` as FastAPI `Depends` functions. ~~In Sprint 0, these SHALL be stubs (e.g., returning a hardcoded test user) with clear `# TODO: Sprint 1` markers.~~ These SHALL now extract the JWT from the `Authorization: Bearer <token>` header, decode it with `python-jose`, validate expiration, and return the user with roles. `require_role` SHALL check that the user has at least one of the required roles and raise HTTP 403 if not.

#### Scenario: Valid JWT extracts user
- **WHEN** a request includes a valid `Authorization: Bearer <token>` header
- **THEN** `get_current_user` SHALL return a dict with `id`, `email`, `nombre`, `apellido`, `roles`

#### Scenario: Missing or invalid token
- **WHEN** a request has no Authorization header or an invalid/expired token
- **THEN** `get_current_user` SHALL raise HTTP 401

#### Scenario: Insufficient role
- **WHEN** a user with roles `["CLIENT"]` accesses an endpoint requiring `["ADMIN"]`
- **THEN** `require_role` SHALL raise HTTP 403 Forbidden
