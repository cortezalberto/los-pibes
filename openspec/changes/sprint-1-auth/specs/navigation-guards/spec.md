## ADDED Requirements

### Requirement: ProtectedRoute component
The system SHALL provide a `ProtectedRoute` component that wraps route elements. It SHALL check: (1) if the user is authenticated (redirect to `/login` if not), (2) if the user has one of the required roles (show 403 if not). If no roles are specified, only auth is required.

#### Scenario: Unauthenticated user
- **WHEN** an unauthenticated user navigates to a protected route
- **THEN** they SHALL be redirected to `/login` with the original path saved for post-login redirect

#### Scenario: Insufficient role
- **WHEN** an authenticated user with role CLIENT navigates to an ADMIN-only route
- **THEN** they SHALL see a 403 "No autorizado" page

#### Scenario: Authorized access
- **WHEN** an authenticated user with the required role navigates to a protected route
- **THEN** the route content SHALL render normally

### Requirement: Role-based navigation menu
The system SHALL display a navigation menu that adapts based on the user's roles. CLIENT sees: Catálogo, Mis Pedidos, Perfil. ADMIN/STOCK/PEDIDOS see their respective admin sections. Unauthenticated users see: Catálogo, Login, Registro.

#### Scenario: Client menu
- **WHEN** a user with only CLIENT role is authenticated
- **THEN** the menu SHALL show Catálogo, Mis Pedidos, Perfil, and Cerrar Sesión

#### Scenario: Admin menu
- **WHEN** a user with ADMIN role is authenticated
- **THEN** the menu SHALL include all client items plus Dashboard, Usuarios, and Gestión sections

#### Scenario: Unauthenticated menu
- **WHEN** no user is authenticated
- **THEN** the menu SHALL show Catálogo, Iniciar Sesión, and Registrarse

### Requirement: Router with protected routes
The system SHALL configure the router so that: `/checkout`, `/mis-pedidos` require CLIENT auth; `/admin/*` routes require ADMIN/STOCK/PEDIDOS auth as appropriate; `/catalogo`, `/login`, `/register` are public.

#### Scenario: Public routes accessible
- **WHEN** an unauthenticated user visits `/catalogo`
- **THEN** the page SHALL render without redirect

#### Scenario: Protected route redirects
- **WHEN** an unauthenticated user visits `/mis-pedidos`
- **THEN** they SHALL be redirected to `/login`
