## ADDED Requirements

### Requirement: Vite + React + TypeScript scaffold
The system SHALL provide a `frontend/` directory with a Vite project using React 18, TypeScript strict mode, and Tailwind CSS. The project SHALL compile and run with `npm install && npm run dev` without errors.

#### Scenario: Dev server starts
- **WHEN** `npm run dev` is executed in the frontend directory
- **THEN** Vite SHALL start on port 5173 and serve the React application

#### Scenario: TypeScript strict mode
- **WHEN** `tsconfig.json` is inspected
- **THEN** `strict: true` SHALL be enabled

### Requirement: Feature-Sliced Design directory structure
The system SHALL organize the frontend following FSD: `src/app/` (providers, router, styles), `src/pages/` (page components), `src/features/` (auth, store, pedidos, admin), `src/hooks/`, `src/shared/` (stores, api, components), `src/types/`.

#### Scenario: Directory structure exists
- **WHEN** the project is scaffolded
- **THEN** all FSD directories SHALL exist with at least an `index.ts` or placeholder file

### Requirement: Router with lazy loading
The system SHALL provide `src/app/router.tsx` using React Router v6 with `React.lazy()` and `Suspense` for all page components. Placeholder pages SHALL exist for: Catalogo, Checkout, MisPedidos, and admin (Dashboard, PedidosAdmin).

#### Scenario: Lazy-loaded pages
- **WHEN** the user navigates to `/catalogo`
- **THEN** the CatalogoPage component SHALL be loaded on demand (code-split)

### Requirement: QueryClient provider
The system SHALL provide `src/app/providers.tsx` wrapping the app with `QueryClientProvider` from TanStack Query with sensible defaults (staleTime, retry).

#### Scenario: TanStack Query available
- **WHEN** any component uses `useQuery` or `useMutation`
- **THEN** the QueryClient context SHALL be available without errors

### Requirement: Base TypeScript types
The system SHALL provide `src/types/index.ts` with type definitions for core domain entities: `Usuario`, `Rol`, `Producto`, `Categoria`, `Ingrediente`, `Pedido`, `DetallePedido`, `Pago`, `CartItem`, `DireccionEntrega`. Types SHALL match the ERD in `04_modelo_de_datos.md`.

#### Scenario: Type consistency with backend
- **WHEN** a backend schema is defined for `Producto`
- **THEN** the frontend `Producto` type SHALL have matching field names and types
