## ADDED Requirements

### Requirement: Cart addItem with accumulation by product+exclusions
The system SHALL accumulate quantity when the same product with the same set of exclusions is added again. If exclusions differ, it SHALL be treated as a separate cart item.

#### Scenario: Same product same exclusions
- **WHEN** "Pizza Margherita (sin mozzarella)" x2 is added, and the cart already has "Pizza Margherita (sin mozzarella)" x1
- **THEN** the cart SHALL have 1 item with quantity 3

#### Scenario: Same product different exclusions
- **WHEN** "Pizza Margherita (sin mozzarella)" is added, and the cart has "Pizza Margherita (sin exclusiones)"
- **THEN** the cart SHALL have 2 separate items

### Requirement: CartDrawer UI
The system SHALL provide a CartDrawer (sidebar drawer) accessible from the Navbar via cart icon with item count badge. It SHALL show: list of items (nombre, personalización, precio, quantity +/- buttons), subtotal per item, total, "Vaciar carrito" button with confirmation, "Ir al checkout" button.

#### Scenario: Empty cart
- **WHEN** the cart is empty and the drawer is opened
- **THEN** it SHALL show "Tu carrito está vacío" with a link to the catalog

#### Scenario: Checkout navigation
- **WHEN** user clicks "Ir al checkout" and is authenticated
- **THEN** they SHALL be navigated to /checkout

#### Scenario: Checkout not authenticated
- **WHEN** user clicks "Ir al checkout" and is NOT authenticated
- **THEN** they SHALL be redirected to /login

### Requirement: Cart icon with badge in Navbar
The system SHALL display a cart icon in the Navbar with a badge showing the total number of items. Clicking it SHALL toggle the CartDrawer.

#### Scenario: Badge count
- **WHEN** the cart has 3 items (quantities: 2, 1, 4)
- **THEN** the badge SHALL show "7" (sum of quantities)
