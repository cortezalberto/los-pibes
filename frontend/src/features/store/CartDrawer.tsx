import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  useCartStore,
  selectCartItems,
  selectRemoveItem,
  selectUpdateQuantity,
  selectClearCart,
  selectTotalPrice,
  cartItemKey,
} from '@/shared/stores/cartStore'
import {
  useUiStore,
  selectCartOpen,
  selectToggleCart,
} from '@/shared/stores/uiStore'
import {
  useAuthStore,
  selectIsAuthenticated,
} from '@/shared/stores/authStore'

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function CartDrawer() {
  const cartOpen = useUiStore(selectCartOpen)
  const toggleCart = useUiStore(selectToggleCart)

  const items = useCartStore(selectCartItems)
  const removeItem = useCartStore(selectRemoveItem)
  const updateQuantity = useCartStore(selectUpdateQuantity)
  const clearCart = useCartStore(selectClearCart)
  const totalPrice = useCartStore(selectTotalPrice)

  const isAuthenticated = useAuthStore(selectIsAuthenticated)
  const navigate = useNavigate()

  const [confirmClear, setConfirmClear] = useState(false)

  if (!cartOpen) return null

  const handleOverlayClick = () => {
    toggleCart()
  }

  const handleCheckout = () => {
    toggleCart()
    if (isAuthenticated) {
      navigate('/checkout')
    } else {
      navigate('/login')
    }
  }

  const handleClearCart = () => {
    if (confirmClear) {
      clearCart()
      setConfirmClear(false)
    } else {
      setConfirmClear(true)
    }
  }

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 z-40 bg-black/50 transition-opacity"
        onClick={handleOverlayClick}
        aria-hidden="true"
      />

      {/* Drawer */}
      <aside className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-4">
          <h2 className="text-lg font-semibold text-gray-900">Carrito</h2>
          <button
            onClick={toggleCart}
            className="rounded-md p-1 text-gray-400 hover:text-gray-600"
          >
            <svg
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <svg
                className="mb-4 h-16 w-16 text-gray-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z"
                />
              </svg>
              <p className="mb-4 text-gray-500">Tu carrito está vacío</p>
              <Link
                to="/catalogo"
                onClick={toggleCart}
                className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
              >
                Ir al catálogo
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-gray-200">
              {items.map((item) => {
                const key = cartItemKey(item.producto_id, item.exclusiones)
                const subtotal = item.precio * item.cantidad

                return (
                  <li key={key} className="flex gap-4 py-4">
                    {/* Image */}
                    <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-md border border-gray-200">
                      {item.imagen ? (
                        <img
                          src={item.imagen}
                          alt={item.nombre}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gray-100">
                          <svg
                            className="h-8 w-8 text-gray-300"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={1.5}
                              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-sm font-medium text-gray-900">
                            {item.nombre}
                          </h3>
                          {item.exclusiones.length > 0 && (
                            <p className="mt-0.5 text-xs text-gray-500">
                              (sin:{' '}
                              {item.exclusiones
                                .map((id) => `#${id}`)
                                .join(', ')}
                              )
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() =>
                            removeItem(item.producto_id, item.exclusiones)
                          }
                          className="ml-2 text-gray-400 hover:text-red-500"
                          title="Eliminar"
                        >
                          <svg
                            className="h-5 w-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        {/* Quantity controls */}
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.producto_id,
                                item.exclusiones,
                                item.cantidad - 1
                              )
                            }
                            className="flex h-7 w-7 items-center justify-center rounded-md border border-gray-300 text-gray-600 hover:bg-gray-50"
                          >
                            -
                          </button>
                          <span className="min-w-[2ch] text-center text-sm font-medium text-gray-900">
                            {item.cantidad}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.producto_id,
                                item.exclusiones,
                                item.cantidad + 1
                              )
                            }
                            className="flex h-7 w-7 items-center justify-center rounded-md border border-gray-300 text-gray-600 hover:bg-gray-50"
                          >
                            +
                          </button>
                        </div>

                        {/* Subtotal */}
                        <p className="text-sm font-medium text-gray-900">
                          ${subtotal.toFixed(2)}
                        </p>
                      </div>
                      <p className="mt-1 text-xs text-gray-500">
                        ${item.precio.toFixed(2)} x {item.cantidad}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-gray-200 px-4 py-4">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-base font-semibold text-gray-900">
                Total
              </span>
              <span className="text-base font-semibold text-gray-900">
                ${totalPrice().toFixed(2)}
              </span>
            </div>

            <div className="space-y-2">
              <button
                onClick={handleCheckout}
                className="w-full rounded-md bg-green-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-green-500"
              >
                Ir al checkout
              </button>

              <button
                onClick={handleClearCart}
                onBlur={() => setConfirmClear(false)}
                className="w-full rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500"
              >
                {confirmClear ? '¿Confirmar vaciar?' : 'Vaciar carrito'}
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  )
}
