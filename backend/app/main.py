"""FastAPI application entrypoint."""

import logging

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from app.core.config import settings
from app.core.rate_limit import limiter

logger = logging.getLogger("foodstore")

# ---------------------------------------------------------------------------
# FastAPI App
# ---------------------------------------------------------------------------
app = FastAPI(
    title="Food Store API",
    description="E-commerce de productos alimenticios — TPI Programación 4",
    version="0.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# ---------------------------------------------------------------------------
# CORS Middleware
# ---------------------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Global Exception Handlers — RFC 7807
# ---------------------------------------------------------------------------
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(
    request: Request, exc: RequestValidationError
) -> JSONResponse:
    """Handle Pydantic validation errors with RFC 7807 format."""
    errors = exc.errors()
    first_error = errors[0] if errors else {}
    field = ".".join(str(loc) for loc in first_error.get("loc", [])) or None
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "detail": first_error.get("msg", "Validation error"),
            "code": "VALIDATION_ERROR",
            "field": field,
        },
    )


@app.exception_handler(status.HTTP_404_NOT_FOUND)
async def not_found_handler(request: Request, exc) -> JSONResponse:
    """Handle 404 errors."""
    detail = getattr(exc, "detail", "Resource not found")
    code = getattr(exc, "code", "NOT_FOUND")
    field = getattr(exc, "field", None)
    return JSONResponse(
        status_code=status.HTTP_404_NOT_FOUND,
        content={"detail": detail, "code": code, "field": field},
    )


@app.exception_handler(Exception)
async def generic_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """Catch-all handler for unhandled exceptions."""
    logger.exception("Unhandled exception: %s", exc)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "detail": "Internal server error",
            "code": "INTERNAL_ERROR",
            "field": None,
        },
    )


# ---------------------------------------------------------------------------
# Health Check
# ---------------------------------------------------------------------------
@app.get("/health", tags=["health"])
async def health_check():
    """Health check endpoint."""
    return {"status": "ok"}


# ---------------------------------------------------------------------------
# Router Registration
# ---------------------------------------------------------------------------
from app.modules.auth.router import router as auth_router  # noqa: E402
from app.modules.categorias.router import router as categorias_router  # noqa: E402
from app.modules.ingredientes.router import router as ingredientes_router  # noqa: E402
from app.modules.productos.router import router as productos_router  # noqa: E402
from app.modules.usuarios.router import router as usuarios_router  # noqa: E402
from app.modules.direcciones.router import router as direcciones_router  # noqa: E402
from app.modules.pedidos.router import router as pedidos_router  # noqa: E402
from app.modules.pagos.router import router as pagos_router  # noqa: E402
from app.modules.admin.router import router as admin_router  # noqa: E402

app.include_router(auth_router, prefix="/api/v1/auth", tags=["auth"])
app.include_router(categorias_router, prefix="/api/v1/categorias", tags=["categorias"])
app.include_router(ingredientes_router, prefix="/api/v1/ingredientes", tags=["ingredientes"])
app.include_router(productos_router, prefix="/api/v1/productos", tags=["productos"])
app.include_router(usuarios_router, prefix="/api/v1/usuarios", tags=["usuarios"])
app.include_router(direcciones_router, prefix="/api/v1/direcciones", tags=["direcciones"])
app.include_router(pedidos_router, prefix="/api/v1/pedidos", tags=["pedidos"])
app.include_router(pagos_router, prefix="/api/v1/pagos", tags=["pagos"])
app.include_router(admin_router, prefix="/api/v1/admin", tags=["admin"])
