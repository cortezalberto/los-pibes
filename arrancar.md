# Flujo de Arranque — Food Store

> Guia cronologica de como se ejecuta el proyecto, paso a paso.

---

## Fase 1 — Docker orquesta el arranque

```bash
docker compose up -d --build
```

**Orden garantizado por `depends_on` + healthchecks:**

```
1. PostgreSQL (db)        <- arranca primero, sin dependencias
   |  healthcheck: pg_isready cada 5s
   |
2. Backend (api)          <- espera que db este HEALTHY
   |  healthcheck: GET /health cada 10s
   |
3. Frontend               <- espera que backend exista (no healthcheck)
```

---

## Fase 2 — Backend boot chain

Uvicorn ejecuta `app.main:app` y esto dispara una cadena de imports sincronica:

```
uvicorn app.main:app --reload
  |
  +- 1. config.py          -> Settings() se instancia AL IMPORTAR
  |     Lee .env -> DATABASE_URL, SECRET_KEY, CORS_ORIGINS, MP keys
  |     Si falta algo requerido -> crash inmediato, no arranca
  |
  +- 2. database.py         -> Crea engine async + session factory
  |     Usa settings.DATABASE_URL (asyncpg driver)
  |     NO conecta todavia — lazy, primera conexion al primer query
  |
  +- 3. security.py         -> Define funciones bcrypt + JWT
  |     No ejecuta nada — solo define hash_password(), create_access_token(), etc.
  |
  +- 4. uow.py              -> Define UnitOfWork (async context manager)
  |     No instancia — se crea por request: async with UnitOfWork() as uow
  |
  +- 5. base_repository.py  -> Define BaseRepository[T] generico
  |     Todas las queries filtran eliminado_en IS NULL automaticamente
  |
  +- 6. dependencies.py     -> Define get_current_user() y require_role()
  |     HTTPBearer scheme creado — no ejecuta auth hasta que llegue un request
  |
  +- 7. main.py             -> Arma la app FastAPI en este orden:
        |
        +- a. Crea FastAPI() con metadata
        +- b. Rate limiter (slowapi) -> app.state.limiter
        +- c. CORS middleware -> permite origins de settings
        +- d. Exception handlers -> RequestValidation, 404, catch-all (RFC 7807)
        +- e. GET /health -> endpoint para Docker healthcheck
        +- f. Registra 9 routers (import + include, en orden):
              auth -> categorias -> ingredientes -> productos ->
              usuarios -> direcciones -> pedidos -> pagos -> admin
              Todos bajo /api/v1/*
```

**Backend escuchando en :8000. Swagger disponible en /docs.**

---

## Fase 3 — Migraciones + Seed (MANUAL)

```bash
# NO se ejecutan automaticamente — hay que correrlos explicito
docker compose exec backend alembic upgrade head     # crea tablas
docker compose exec backend python -m app.db.seed    # datos iniciales
```

**Alembic** corre `env.py` -> importa TODOS los modelos -> ejecuta 12 migraciones en orden FK:

```
M1: Rol, EstadoPedido, FormaPago (sin FK)
 -> M2: Usuario
  -> M3: UsuarioRol, RefreshToken
   -> M4: DireccionEntrega
    -> M5: Categoria (self-ref)
     -> M6: Ingrediente
      -> M7: Producto
       -> M8: ProductoCategoria, ProductoIngrediente (M2M)
        -> M9: Pedido
         -> M10: DetallePedido
          -> M11: HistorialEstadoPedido
           -> M12: Pago
```

**Seed** inserta en orden FK con `ON CONFLICT DO NOTHING` (idempotente):

```
1. Rol (ADMIN, STOCK, PEDIDOS, CLIENT)
2. EstadoPedido (6 estados)
3. FormaPago (MERCADOPAGO, EFECTIVO, TRANSFERENCIA)
4. Usuario admin (admin@foodstore.com / Admin1234!)
5. UsuarioRol (admin -> ADMIN)
```

---

## Fase 4 — Frontend boot chain

Vite ejecuta `npm run dev -- --host 0.0.0.0` y sirve:

```
Browser carga http://localhost:5173
  |
  +- 1. index.html           -> <div id="root"> + carga /src/main.tsx
  |
  +- 2. main.tsx             -> Crea React root, renderiza:
  |     <StrictMode>
  |       <Providers>         <- QueryClient + Toaster
  |         <AppRouter />     <- Router con todas las rutas
  |       </Providers>
  |     </StrictMode>
  |
  +- 3. providers.tsx         -> QueryClient configurado:
  |     staleTime: 5min, retry: 1, refetchOnWindowFocus: false
  |
  +- 4. Zustand stores se inicializan AL IMPORTAR:
  |     +- authStore  -> rehidrata de localStorage['foodstore-auth']
  |     |               (si habia sesion previa, el usuario ya esta logueado)
  |     +- cartStore  -> rehidrata de localStorage['foodstore-cart']
  |     |               (items del carrito sobreviven refresh)
  |     +- paymentStore -> estado fresco (idle), NO persiste
  |     +- uiStore      -> estado fresco (todo cerrado), NO persiste
  |
  +- 5. axios.ts             -> Crea instancia Axios + interceptores:
  |     +- Request interceptor: lee authStore.getState().accessToken
  |     |   -> adjunta Authorization: Bearer <token> a CADA request
  |     +- Response interceptor:
  |         +- 401 -> intenta refresh token transparente
  |         |        exito -> reintenta request original
  |         |        falla -> logout + redirect a /login
  |         +- otros errores -> toast de error
  |
  +- 6. router.tsx            -> Todas las pages con lazy():
  |     Rutas publicas:  /, /catalogo, /login, /register
  |     Protegidas:      /checkout, /mis-pedidos, /perfil
  |     Admin:           /admin/* (requiere rol ADMIN)
  |     Stock:           /admin/categorias|ingredientes|productos (ADMIN o STOCK)
  |
  +- 7. Layout.tsx            -> Renderiza estructura base:
        +- <Navbar />         -> lee authStore para mostrar menu segun rol
        +- <CartDrawer />     -> suscrito a cartStore
        +- <Outlet />         -> aca se renderizan las pages por ruta
```

**Frontend listo. Usuario puede navegar.**

---

## Fase 5 — Runtime (ciclo de vida de un request)

```
Browser -> Axios (+ Bearer token) -> FastAPI Router
  |
  +- Router: Depends(get_current_user) -> decodifica JWT
  +- Router: Depends(require_role(["ADMIN"])) -> verifica RBAC
  +- Router: delega a Service (CERO logica en router)
  |
  +- Service: async with UnitOfWork() as uow
  |   +- uow.__aenter__() -> crea AsyncSession
  |   +- Repository queries (filtran soft-delete automatico)
  |   +- Logica de negocio (FSM, validaciones, snapshots)
  |   +- uow.__aexit__() -> commit si OK, rollback si excepcion
  |
  +- Response -> JSON al browser -> TanStack Query cachea
```

---

## Resumen visual completo

```
[PostgreSQL] --healthy--> [Backend: FastAPI]
                              |
                          alembic upgrade head (manual)
                          python -m app.db.seed  (manual)
                              |
                          /health OK --> [Frontend: Vite/React]
                                              |
                                         Stores rehidratan de localStorage
                                         Axios interceptors listos
                                         Router + lazy pages listos
                                              |
                                         Usuario navega --> Axios --> API
```

**Dato clave:** Las migraciones y el seed son los unicos pasos manuales. Todo lo demas es automatico por Docker + imports de Python/JS.
