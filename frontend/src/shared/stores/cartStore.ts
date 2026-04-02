import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartItem } from '@/types'

const EMPTY_ITEMS: CartItem[] = []

// ---------------------------------------------------------------------------
// Composite key: producto_id + sorted exclusiones → unique cart line
// ---------------------------------------------------------------------------
export function cartItemKey(productoId: number, exclusiones: number[]): string {
  return `${productoId}:${JSON.stringify([...exclusiones].sort())}`
}

interface CartState {
  items: CartItem[]
  addItem: (item: CartItem) => void
  removeItem: (productoId: number, exclusiones: number[]) => void
  updateQuantity: (productoId: number, exclusiones: number[], cantidad: number) => void
  clearCart: () => void
  totalItems: () => number
  totalPrice: () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: EMPTY_ITEMS,

      addItem: (item) =>
        set((state) => {
          const key = cartItemKey(item.producto_id, item.exclusiones)
          const existing = state.items.find(
            (i) => cartItemKey(i.producto_id, i.exclusiones) === key
          )
          if (existing) {
            return {
              items: state.items.map((i) =>
                i === existing
                  ? { ...i, cantidad: i.cantidad + item.cantidad }
                  : i
              ),
            }
          }
          return { items: [...state.items, item] }
        }),

      removeItem: (productoId, exclusiones) =>
        set((state) => {
          const key = cartItemKey(productoId, exclusiones)
          return {
            items: state.items.filter(
              (i) => cartItemKey(i.producto_id, i.exclusiones) !== key
            ),
          }
        }),

      updateQuantity: (productoId, exclusiones, cantidad) =>
        set((state) => {
          const key = cartItemKey(productoId, exclusiones)
          if (cantidad <= 0) {
            return {
              items: state.items.filter(
                (i) => cartItemKey(i.producto_id, i.exclusiones) !== key
              ),
            }
          }
          return {
            items: state.items.map((i) =>
              cartItemKey(i.producto_id, i.exclusiones) === key
                ? { ...i, cantidad }
                : i
            ),
          }
        }),

      clearCart: () => set({ items: EMPTY_ITEMS }),

      totalItems: () => get().items.reduce((sum, i) => sum + i.cantidad, 0),

      totalPrice: () =>
        get().items.reduce((sum, i) => sum + i.precio * i.cantidad, 0),
    }),
    {
      name: 'foodstore-cart',
      version: 2,
    }
  )
)

// Named selectors
export const selectCartItems = (s: CartState) => s.items
export const selectAddItem = (s: CartState) => s.addItem
export const selectRemoveItem = (s: CartState) => s.removeItem
export const selectUpdateQuantity = (s: CartState) => s.updateQuantity
export const selectClearCart = (s: CartState) => s.clearCart
export const selectTotalItems = (s: CartState) => s.totalItems
export const selectTotalPrice = (s: CartState) => s.totalPrice
