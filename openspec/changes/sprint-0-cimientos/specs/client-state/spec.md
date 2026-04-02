## ADDED Requirements

### Requirement: Auth store with persistence
The system SHALL provide `src/shared/stores/authStore.ts` using Zustand with `persist` middleware. It SHALL store `accessToken` (string|null), `usuario` (Usuario|null), and expose `isAuthenticated` (derived), `login(tokens, user)`, `updateTokens(tokens)`, `logout()`, and `reset()` actions. Only `accessToken` SHALL be persisted to localStorage.

#### Scenario: Token persists across page refresh
- **WHEN** the user refreshes the browser after login
- **THEN** `accessToken` SHALL be restored from localStorage

#### Scenario: Logout clears state
- **WHEN** `logout()` is called
- **THEN** `accessToken` and `usuario` SHALL be set to null and localStorage SHALL be cleared

### Requirement: Cart store with persistence
The system SHALL provide `src/shared/stores/cartStore.ts` using Zustand with `persist` middleware. It SHALL store `items: CartItem[]` and expose `addItem` (accumulates quantity), `removeItem`, `updateQuantity`, `clearCart`, `totalItems()` (derived), and `totalPrice()` (derived). Items SHALL persist to localStorage.

#### Scenario: Add same product accumulates
- **WHEN** a product already in the cart is added again with quantity 2
- **THEN** the existing item's quantity SHALL increase by 2 (not create a duplicate)

#### Scenario: Cart persists after logout
- **WHEN** the user logs out and logs back in
- **THEN** the cart items SHALL still be present (cart is user-agnostic)

### Requirement: Payment store (ephemeral)
The system SHALL provide `src/shared/stores/paymentStore.ts` using Zustand WITHOUT persist. It SHALL store `status` (idle|processing|success|failure|pending), `mpPaymentId` (number|null), `error` (string|null), and expose `setStatus`, `reset` actions.

#### Scenario: State resets on page refresh
- **WHEN** the user refreshes the page during payment
- **THEN** payment store SHALL be in initial state (status: idle)

### Requirement: UI store (ephemeral)
The system SHALL provide `src/shared/stores/uiStore.ts` using Zustand WITHOUT persist. It SHALL store `cartOpen` (boolean), `sidebarOpen` (boolean), `activeModal` (string|null), and expose toggle/set actions.

#### Scenario: Cart drawer toggle
- **WHEN** `toggleCart()` is called while `cartOpen` is false
- **THEN** `cartOpen` SHALL become true

### Requirement: Zustand selector pattern enforcement
All stores SHALL export named selector functions. Components SHALL NEVER destructure from store calls. Object-returning selectors SHALL use `useShallow`. Nullable array fallbacks SHALL use module-level `EMPTY_*` constants.

#### Scenario: Correct selector usage
- **WHEN** a component needs `items` from cartStore
- **THEN** it SHALL use `useCartStore(selectItems)` not `const { items } = useCartStore()`
