"""Custom exception classes for RFC 7807 error responses."""

from fastapi import HTTPException, status


class NotFoundError(HTTPException):
    """Raised when a resource is not found."""

    def __init__(self, entity_name: str, entity_id: int | str) -> None:
        super().__init__(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"{entity_name} {entity_id} not found",
        )
        self.code = "NOT_FOUND"
        self.field = None


class ForbiddenError(HTTPException):
    """Raised when the user lacks permission."""

    def __init__(self, action: str = "access this resource") -> None:
        super().__init__(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Not allowed to {action}",
        )
        self.code = "FORBIDDEN"
        self.field = None


class ValidationError(HTTPException):
    """Raised for business-rule validation failures."""

    def __init__(self, message: str, field: str | None = None) -> None:
        super().__init__(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=message,
        )
        self.code = "VALIDATION_ERROR"
        self.field = field


class ConflictError(HTTPException):
    """Raised when a resource already exists or conflicts."""

    def __init__(self, message: str) -> None:
        super().__init__(
            status_code=status.HTTP_409_CONFLICT,
            detail=message,
        )
        self.code = "CONFLICT"
        self.field = None
