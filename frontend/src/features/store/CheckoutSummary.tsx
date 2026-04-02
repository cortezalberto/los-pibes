import type { CartItem } from '@/types'
import type { ValidationResult } from '@/hooks/usePedidos'
import { cartItemKey } from '@/shared/stores/cartStore'

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface Props {
  items: CartItem[]
  validation: ValidationResult | null
  totalPrice: number
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function CheckoutSummary({ items, validation, totalPrice }: Props) {
  const isInvalid = validation !== null && !validation.valid

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">
        Resumen del pedido
      </h2>

      {/* Invalid cart banner */}
      {isInvalid && (
        <div className="mb-4 rounded-md bg-red-50 p-4 text-sm text-red-700">
          <p className="font-medium">
            Algunos productos tienen problemas. Revisá los detalles abajo.
          </p>
        </div>
      )}

      {items.length === 0 ? (
        <p className="text-sm text-gray-500">Tu carrito está vacío.</p>
      ) : (
        <>
          <ul className="divide-y divide-gray-200">
            {items.map((item) => {
              const key = cartItemKey(item.producto_id, item.exclusiones)
              const subtotal = item.precio * item.cantidad

              // Find matching validation item
              const valItem = validation?.items.find(
                (v) => v.producto_id === item.producto_id
              )

              const hasPriceWarning =
                valItem &&
                valItem.precio_actual !== valItem.precio_esperado
              const hasStockError =
                valItem &&
                valItem.stock_disponible < valItem.cantidad_solicitada

              return (
                <li key={key} className="py-3">
                  <div className="flex items-center justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {item.nombre}
                      </p>
                      {item.exclusiones.length > 0 && (
                        <p className="text-xs text-gray-500">
                          (sin: {item.exclusiones.map((id) => `#${id}`).join(', ')})
                        </p>
                      )}
                      <p className="mt-0.5 text-xs text-gray-500">
                        ${item.precio.toFixed(2)} × {item.cantidad}
                      </p>
                    </div>
                    <p className="ml-4 text-sm font-medium text-gray-900">
                      ${subtotal.toFixed(2)}
                    </p>
                  </div>

                  {/* Warnings */}
                  {hasPriceWarning && (
                    <div className="mt-1 rounded bg-yellow-50 px-2 py-1 text-xs text-yellow-700">
                      El precio cambió: ${valItem.precio_esperado.toFixed(2)} →
                      ${valItem.precio_actual.toFixed(2)}
                    </div>
                  )}
                  {hasStockError && (
                    <div className="mt-1 rounded bg-red-50 px-2 py-1 text-xs text-red-700">
                      Stock insuficiente: pediste {valItem.cantidad_solicitada},
                      disponible {valItem.stock_disponible}
                    </div>
                  )}
                </li>
              )
            })}
          </ul>

          {/* Total */}
          <div className="mt-4 flex items-center justify-between border-t border-gray-200 pt-4">
            <span className="text-base font-semibold text-gray-900">Total</span>
            <span className="text-base font-semibold text-gray-900">
              ${totalPrice.toFixed(2)}
            </span>
          </div>
        </>
      )}
    </div>
  )
}
