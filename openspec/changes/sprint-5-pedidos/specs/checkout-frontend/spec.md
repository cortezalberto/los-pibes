## ADDED Requirements

### Requirement: Checkout page with full flow
The system SHALL provide a CheckoutPage at `/checkout` (requires CLIENT auth) with steps: (1) review cart items with current prices and stock validation, (2) select delivery address from user's addresses, (3) select payment method, (4) order summary with total, (5) confirm button.

#### Scenario: Successful checkout
- **WHEN** user confirms the order with valid cart, address, and payment method
- **THEN** the order SHALL be created, cart SHALL be cleared, and user SHALL see a success confirmation

#### Scenario: Stock issue during checkout
- **WHEN** a product's stock became insufficient between cart addition and checkout
- **THEN** the checkout SHALL display a warning and allow the user to adjust quantities

#### Scenario: Price changed warning
- **WHEN** a product's price changed since it was added to cart
- **THEN** the checkout SHALL show the updated price and ask for confirmation

### Requirement: Address selection
The system SHALL display the user's addresses with the default pre-selected. The user SHALL be able to change the selected address or add a new one inline.

#### Scenario: Default address pre-selected
- **WHEN** the checkout page loads
- **THEN** the user's default address SHALL be pre-selected

### Requirement: Payment method selection
The system SHALL display available payment methods (from the forma_pago catalog). The user SHALL select one before confirming.

### Requirement: Post-checkout confirmation
After successful order creation, the system SHALL: (1) clear the cart, (2) show a success page with order number and status, (3) provide a link to "Mis Pedidos".

#### Scenario: Cart cleared after checkout
- **WHEN** the order is successfully created
- **THEN** the cart SHALL be empty
