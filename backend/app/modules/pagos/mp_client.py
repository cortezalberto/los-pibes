"""MercadoPago SDK wrapper — preference creation and payment lookup."""

import logging

import mercadopago
from mercadopago.config import RequestOptions

from app.core.config import settings

logger = logging.getLogger("foodstore.pagos")

sdk = mercadopago.SDK(settings.MP_ACCESS_TOKEN)


def create_preference(
    items: list[dict],
    external_reference: str,
    idempotency_key: str,
) -> dict:
    """Create a MercadoPago payment preference.

    Args:
        items: List of dicts with {title, quantity, unit_price, currency_id}.
        external_reference: Our internal reference (e.g. "pedido-{id}").
        idempotency_key: UUID to prevent duplicate preferences.

    Returns:
        {"id": preference_id, "init_point": checkout_url}
    """
    back_urls_base = settings.CORS_ORIGINS[0] if settings.CORS_ORIGINS else "http://localhost:5173"

    preference_data = {
        "items": items,
        "external_reference": external_reference,
        "back_urls": {
            "success": f"{back_urls_base}/payment-result?status=approved",
            "failure": f"{back_urls_base}/payment-result?status=rejected",
            "pending": f"{back_urls_base}/payment-result?status=pending",
        },
        "auto_return": "approved",
    }

    # Only add notification_url if configured (won't work in local dev)
    if settings.MP_NOTIFICATION_URL:
        preference_data["notification_url"] = settings.MP_NOTIFICATION_URL

    request_options = RequestOptions()
    request_options.custom_headers = {"X-Idempotency-Key": idempotency_key}

    result = sdk.preference().create(preference_data, request_options)

    response = result.get("response", {})
    status_code = result.get("status")

    if status_code not in (200, 201):
        logger.error("MP preference creation failed: status=%s response=%s", status_code, response)
        raise RuntimeError(f"MercadoPago error: {response.get('message', 'Unknown error')}")

    return {
        "id": response["id"],
        "init_point": response.get("init_point", response.get("sandbox_init_point", "")),
    }


def get_payment(payment_id: int) -> dict:
    """Get payment details from MercadoPago API for webhook verification.

    Args:
        payment_id: The MP payment ID received in the webhook.

    Returns:
        Full payment response dict from MP.
    """
    result = sdk.payment().get(payment_id)

    response = result.get("response", {})
    status_code = result.get("status")

    if status_code != 200:
        logger.error("MP get_payment failed: status=%s response=%s", status_code, response)
        raise RuntimeError(f"MercadoPago error fetching payment {payment_id}")

    return response
