## ADDED Requirements

### Requirement: Catalog page with product grid
The system SHALL provide a CatalogoPage at `/catalogo` (public) displaying products in a responsive grid (1-2-3-4 columns). Each card shows: imagen (placeholder if null), nombre, precio, stock indicator (in stock / agotado), and an "Add to cart" button (disabled if out of stock).

#### Scenario: Responsive grid
- **WHEN** the catalog is viewed on desktop
- **THEN** products SHALL display in a 3-4 column grid

#### Scenario: Out of stock indication
- **WHEN** a product has stock_cantidad = 0
- **THEN** the card SHALL show "Agotado" badge and disable the add-to-cart button

### Requirement: Catalog filters
The system SHALL provide filter controls: category dropdown (from category tree), text search input (debounced 300ms), allergen exclusion toggle. Filters SHALL update the product query via URL params.

#### Scenario: Category filter
- **WHEN** user selects "Pizzas" from category dropdown
- **THEN** only products in "Pizzas" category SHALL be displayed

### Requirement: Product detail page
The system SHALL provide a product detail view (modal or page) showing: nombre, descripcion, precio_base, imagen, list of categories, list of ingredients with allergen badges, stock status. Ingredients marked as `es_removible` SHALL be visually distinct.

#### Scenario: Allergen badge
- **WHEN** an ingredient is an allergen
- **THEN** it SHALL display a red "Alérgeno" badge

### Requirement: Pagination
The system SHALL paginate catalog results with page controls (prev/next/page numbers). Default page size: 12.

#### Scenario: Navigation between pages
- **WHEN** user clicks "Next" on page 1
- **THEN** page 2 products SHALL load
