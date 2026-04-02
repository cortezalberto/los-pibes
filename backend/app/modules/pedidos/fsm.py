"""Finite State Machine for order status transitions."""

# Valid transitions: current_state -> list of allowed target states
TRANSITIONS: dict[str, list[str]] = {
    "PENDIENTE": ["CONFIRMADO", "CANCELADO"],
    "CONFIRMADO": ["EN_PREP", "CANCELADO"],
    "EN_PREP": ["EN_CAMINO", "CANCELADO"],
    "EN_CAMINO": ["ENTREGADO"],
    "ENTREGADO": [],  # terminal
    "CANCELADO": [],  # terminal
}

# Roles allowed to cancel per current state
CANCEL_PERMISSIONS: dict[str, list[str]] = {
    "PENDIENTE": ["CLIENT", "ADMIN", "PEDIDOS"],  # owner or admin
    "CONFIRMADO": ["ADMIN", "PEDIDOS"],
    "EN_PREP": ["ADMIN"],
    "EN_CAMINO": [],  # cannot cancel — already on the way
}

TERMINAL_STATES = {"ENTREGADO", "CANCELADO"}


def validate_transition(current: str, target: str) -> bool:
    """Check if transitioning from *current* to *target* is allowed."""
    allowed = TRANSITIONS.get(current, [])
    return target in allowed


def get_allowed_transitions(current: str) -> list[str]:
    """Return the list of valid target states from *current*."""
    return TRANSITIONS.get(current, [])


def can_cancel(current: str, actor_roles: list[str]) -> bool:
    """Check if an actor with *actor_roles* can cancel an order in *current* state."""
    allowed_roles = CANCEL_PERMISSIONS.get(current, [])
    return any(role in allowed_roles for role in actor_roles)
