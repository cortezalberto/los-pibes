## ADDED Requirements

### Requirement: Async database engine and session factory
The system SHALL provide `app/core/database.py` with an async SQLAlchemy engine using `asyncpg` and an `async_sessionmaker` factory. The `DATABASE_URL` SHALL be read from config.

#### Scenario: Connection to PostgreSQL
- **WHEN** the backend starts with a valid `DATABASE_URL`
- **THEN** the async engine SHALL establish a connection pool to PostgreSQL

#### Scenario: Session lifecycle
- **WHEN** a request handler uses the session factory
- **THEN** a new `AsyncSession` SHALL be created per request and closed after the response

### Requirement: Alembic initialized with autogenerate
The system SHALL initialize Alembic with `async` mode targeting the SQLModel metadata. `env.py` SHALL include `compare_type=True` for accurate type comparison. The `alembic/` directory SHALL be at the backend root.

#### Scenario: Generate migration
- **WHEN** `alembic revision --autogenerate -m "initial"` is run
- **THEN** a migration file SHALL be generated reflecting all models imported in the metadata

#### Scenario: Apply migration
- **WHEN** `alembic upgrade head` is run against an empty database
- **THEN** all catalog tables (Rol, EstadoPedido, FormaPago, Usuario, UsuarioRol) SHALL be created

### Requirement: Catalog models for seed data
The system SHALL define SQLModel models for `Rol` (PK: `codigo VARCHAR(20)`), `EstadoPedido` (PK: `codigo VARCHAR(20)`), `FormaPago` (PK: `codigo VARCHAR(20)`), `Usuario`, and `UsuarioRol`. These are the minimum models needed for seed data.

#### Scenario: Rol model with semantic PK
- **WHEN** a `Rol` record is created with `codigo="ADMIN"`
- **THEN** the primary key SHALL be the string `"ADMIN"`, not an auto-increment integer

### Requirement: Idempotent seed script
The system SHALL provide `app/db/seed.py` executable via `python -m app.db.seed`. The script SHALL use `INSERT ... ON CONFLICT DO NOTHING` to load: 4 roles (ADMIN, STOCK, PEDIDOS, CLIENT), 6 order states (PENDIENTE, CONFIRMADO, EN_PREP, EN_CAMINO, ENTREGADO, CANCELADO), 3 payment methods (MERCADOPAGO, EFECTIVO, TRANSFERENCIA), and 1 admin user (admin@foodstore.com / Admin1234! with ADMIN role).

#### Scenario: First execution
- **WHEN** `python -m app.db.seed` is run on a fresh database (post-migration)
- **THEN** all seed records SHALL be inserted successfully

#### Scenario: Idempotent re-execution
- **WHEN** `python -m app.db.seed` is run a second time
- **THEN** no errors SHALL occur and no duplicate records SHALL be created

#### Scenario: Admin user password
- **WHEN** the admin user is seeded
- **THEN** the password SHALL be hashed with bcrypt cost factor >= 12, never stored in plaintext
