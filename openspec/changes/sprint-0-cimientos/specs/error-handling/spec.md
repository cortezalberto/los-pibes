## ADDED Requirements

### Requirement: Backend exception handlers with RFC 7807 format
The system SHALL register global exception handlers in `app/main.py` for `HTTPException`, `RequestValidationError`, and generic `Exception`. All error responses SHALL follow the format: `{ "detail": string, "code": string, "field": string|null }` with appropriate HTTP status codes.

#### Scenario: Validation error response
- **WHEN** a request body fails Pydantic validation
- **THEN** the response SHALL be HTTP 422 with `{ "detail": "Validation error", "code": "VALIDATION_ERROR", "field": "<field_name>" }`

#### Scenario: Not found error
- **WHEN** a resource is requested that does not exist
- **THEN** the response SHALL be HTTP 404 with `{ "detail": "Resource not found", "code": "NOT_FOUND", "field": null }`

#### Scenario: Unhandled server error
- **WHEN** an unexpected exception occurs
- **THEN** the response SHALL be HTTP 500 with `{ "detail": "Internal server error", "code": "INTERNAL_ERROR", "field": null }` and the exception SHALL be logged

### Requirement: Custom exception classes
The system SHALL provide `app/core/exceptions.py` with exception classes: `NotFoundError(entity_name, entity_id)`, `ForbiddenError(action)`, `ValidationError(message, field)`, `ConflictError(message)`. These SHALL be caught by the global handlers and translated to RFC 7807 responses.

#### Scenario: NotFoundError creates 404
- **WHEN** a service raises `NotFoundError("Producto", 42)`
- **THEN** the response SHALL be HTTP 404 with `{ "detail": "Producto 42 not found", "code": "NOT_FOUND", "field": null }`

### Requirement: Frontend toast notification component
The system SHALL provide a reusable Toast component in `src/shared/components/Toast.tsx` capable of displaying success, error, warning, and info messages. It SHALL auto-dismiss after a configurable timeout (default 5 seconds).

#### Scenario: Error toast from API
- **WHEN** an API call fails with HTTP 400+
- **THEN** a red error toast SHALL display with the `detail` message from the RFC 7807 response

#### Scenario: Auto-dismiss
- **WHEN** a toast is displayed with default settings
- **THEN** it SHALL automatically disappear after 5 seconds

### Requirement: Global Axios error handler for toasts
The system SHALL add a response error handler in the Axios instance that extracts the `detail` field from RFC 7807 error responses and triggers a toast notification, except for 401 errors (which are handled by the refresh interceptor).

#### Scenario: API error shows toast
- **WHEN** any API call returns HTTP 400, 403, 404, 409, or 422
- **THEN** an error toast SHALL be displayed with the server's `detail` message

#### Scenario: 401 errors are silent
- **WHEN** an API call returns HTTP 401
- **THEN** no toast SHALL be displayed (the refresh interceptor handles it)
