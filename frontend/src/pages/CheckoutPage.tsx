import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  useCartStore,
  selectCartItems,
  selectClearCart,
  selectTotalPrice,
} from '@/shared/stores/cartStore'
import {
  useValidateCart,
  useCreatePedido,
} from '@/hooks/usePedidos'
import type { ValidationResult } from '@/hooks/usePedidos'
import { CheckoutSummary } from '@/features/store/CheckoutSummary'
import { AddressSelector } from '@/features/store/AddressSelector'
import { PaymentMethodSelector } from '@/features/store/PaymentMethodSelector'

// ---------------------------------------------------------------------------
// CheckoutPage
// ---------------------------------------------------------------------------

export default function CheckoutPage() {
  const items = useCartStore(selectCartItems)
  const clearCart = useCartStore(selectClearCart)
  const totalPrice = useCartStore(selectTotalPrice)

  const navigate = useNavigate()

  // Local state
  const [selectedDireccionId, setSelectedDireccionId] = useState<number | null>(null)
  const [selectedFormaPago, setSelectedFormaPago] = useState<string | null>(null)
  const [notas, setNotas] = useState('')
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null)

  // Mutations
  const validateMutation = useValidateCart()
  const createPedidoMutation = useCreatePedido()

  // Validate cart on mount / when items change
  useEffect(() => {
    if (items.length === 0) {
      setValidationResult(null)
      return
    }

    const validateItems = items.map((item) => ({
      producto_id: item.producto_id,
      cantidad: item.cantidad,
      precio_esperado: item.precio,
    }))

    validateMutation.mutate(validateItems, {
      onSuccess: (result) => {
        setValidationResult(result)
      },
      onError: () => {
        // Validation endpoint failed — allow checkout anyway (server will re-validate)
        setValidationResult(null)
      },
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items])

  // Address change handler (stable ref for child component)
  const handleAddressChange = useCallback((id: number) => {
    setSelectedDireccionId(id)
  }, [])

  // Payment method change handler
  const handlePaymentChange = useCallback((method: string) => {
    setSelectedFormaPago(method)
  }, [])

  // Can submit?
  const cartEmpty = items.length === 0
  const validationInvalid = validationResult !== null && !validationResult.valid
  const canSubmit =
    !cartEmpty &&
    selectedDireccionId !== null &&
    selectedFormaPago !== null &&
    !validationInvalid &&
    !createPedidoMutation.isPending

  // Submit order
  const handleConfirm = () => {
    if (!canSubmit || selectedDireccionId === null || selectedFormaPago === null) return

    const orderItems = items.map((item) => ({
      producto_id: item.producto_id,
      cantidad: item.cantidad,
      exclusiones: item.exclusiones.length > 0 ? item.exclusiones : undefined,
    }))

    createPedidoMutation.mutate(
      {
        direccion_id: selectedDireccionId,
        forma_pago_codigo: selectedFormaPago,
        notas: notas.trim() || undefined,
        items: orderItems,
      },
      {
        onSuccess: (pedido) => {
          clearCart()
          toast.success('Pedido creado exitosamente')
          navigate(`/order-confirmation/${pedido.id}`)
        },
      }
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-bold text-gray-900">Checkout</h1>

      {cartEmpty ? (
        <div className="rounded-lg border border-gray-200 bg-white p-8 text-center">
          <p className="mb-4 text-gray-500">Tu carrito está vacío.</p>
          <Link
            to="/catalogo"
            className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
          >
            Volver al catálogo
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Left column: address + payment + notes */}
          <div className="space-y-6 lg:col-span-2">
            <AddressSelector
              selectedId={selectedDireccionId}
              onChange={handleAddressChange}
            />

            <PaymentMethodSelector
              selectedMethod={selectedFormaPago}
              onChange={handlePaymentChange}
            />

            {/* Notes */}
            <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-semibold text-gray-900">
                Notas (opcional)
              </h2>
              <textarea
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                rows={3}
                placeholder="Instrucciones especiales para tu pedido..."
                className="block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              />
            </div>
          </div>

          {/* Right column: summary + actions */}
          <div className="space-y-4">
            <CheckoutSummary
              items={items}
              validation={validationResult}
              totalPrice={totalPrice()}
            />

            <button
              onClick={handleConfirm}
              disabled={!canSubmit}
              className="w-full rounded-md bg-green-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-green-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {createPedidoMutation.isPending
                ? 'Procesando...'
                : 'Confirmar Pedido'}
            </button>

            {validationInvalid && (
              <p className="text-center text-xs text-red-600">
                Corregí los problemas del carrito antes de confirmar.
              </p>
            )}

            <Link
              to="/catalogo"
              className="block text-center text-sm font-medium text-indigo-600 hover:text-indigo-500"
            >
              Volver al catálogo
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
