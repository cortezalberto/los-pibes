## ADDED Requirements

### Requirement: Get current user profile
The system SHALL provide `GET /api/v1/usuarios/me` (requires auth) returning the authenticated user's profile: id, nombre, apellido, email, telefono, roles.

#### Scenario: Authenticated user retrieves profile
- **WHEN** an authenticated user calls GET /api/v1/usuarios/me
- **THEN** the response SHALL be HTTP 200 with user data including roles

### Requirement: Update profile
The system SHALL provide `PATCH /api/v1/usuarios/me` (requires auth) accepting `{ nombre?, apellido?, telefono? }`. Only provided fields SHALL be updated.

#### Scenario: Update name only
- **WHEN** a user sends `{ nombre: "NewName" }` to PATCH /api/v1/usuarios/me
- **THEN** only `nombre` SHALL be updated, other fields remain unchanged

### Requirement: Change password
The system SHALL provide `PATCH /api/v1/usuarios/me/password` (requires auth) accepting `{ current_password, new_password }`. It SHALL verify the current password before changing.

#### Scenario: Correct current password
- **WHEN** a user provides their correct current password and a valid new password
- **THEN** the password SHALL be changed and all refresh tokens SHALL be revoked

#### Scenario: Wrong current password
- **WHEN** a user provides an incorrect current password
- **THEN** the response SHALL be HTTP 400 with "Current password is incorrect"

#### Scenario: New password too short
- **WHEN** a user provides a new password shorter than 8 characters
- **THEN** the response SHALL be HTTP 422 validation error
