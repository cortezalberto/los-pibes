## ADDED Requirements

### Requirement: Admin categories CRUD page
The system SHALL provide an admin page at `/admin/categorias` with: list of categories in a table, create button, edit button per row, delete button per row with confirmation dialog. Forms SHALL use the useActionState pattern. The page SHALL be protected for ADMIN/STOCK roles.

#### Scenario: View categories list
- **WHEN** an admin navigates to /admin/categorias
- **THEN** a table with all categories (nombre, padre, creado_en) SHALL be displayed

#### Scenario: Create category via form
- **WHEN** an admin fills the create form with nombre and optional padre
- **THEN** the category SHALL be created via API and the list SHALL refresh

### Requirement: Admin ingredients CRUD page
The system SHALL provide an admin page at `/admin/ingredientes` with: list of ingredients, create/edit/delete operations. The allergen flag SHALL be displayed as a badge. The page SHALL be protected for ADMIN/STOCK roles.

#### Scenario: View ingredients with allergen badge
- **WHEN** an admin views the ingredients list
- **THEN** ingredients with `es_alergeno=true` SHALL show a visual allergen badge

### Requirement: Client profile page
The system SHALL provide a profile page at `/perfil` with: display of current user data, edit form for nombre/apellido/telefono, change password form (current + new). Protected for authenticated users.

#### Scenario: Edit profile
- **WHEN** a client edits their name and submits
- **THEN** the profile SHALL update and show a success toast
