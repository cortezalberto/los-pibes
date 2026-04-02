import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '@/shared/api/axios'
import type { Pedido, PaginatedResponse, PedidoListItem } from '@/types'

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------

const PEDIDOS_KEY = ['pedidos'] as const

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ValidateCartItem {
  producto_id: number
  cantidad: number
  precio_esperado: number
}

export interface ValidationItemResult {
  producto_id: number
  nombre: string
  valid: boolean
  precio_actual: number
  precio_esperado: number
  stock_disponible: number
  cantidad_solicitada: number
  warnings: string[]
}

export interface ValidationResult {
  valid: boolean
  items: ValidationItemResult[]
}

export interface CartItemInput {
  producto_id: number
  cantidad: number
  exclusiones?: number[]
}

export interface CreateOrderData {
  direccion_id: number
  forma_pago_codigo: string
  notas?: string
  items: CartItemInput[]
}

// ---------------------------------------------------------------------------
// useValidateCart — POST /api/v1/pedidos/validate-cart
// ---------------------------------------------------------------------------

export function useValidateCart() {
  return useMutation({
    mutationFn: async (items: ValidateCartItem[]) => {
      const { data } = await api.post<ValidationResult>(
        '/api/v1/pedidos/validate-cart',
        { items }
      )
      return data
    },
  })
}

// ---------------------------------------------------------------------------
// useCreatePedido — POST /api/v1/pedidos
// ---------------------------------------------------------------------------

export function useCreatePedido() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: CreateOrderData) => {
      const { data } = await api.post<Pedido>('/api/v1/pedidos', payload)
      return data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PEDIDOS_KEY })
    },
  })
}

// ---------------------------------------------------------------------------
// usePedidos — GET /api/v1/pedidos (paginated)
// ---------------------------------------------------------------------------

export function usePedidos(page = 1, size = 10) {
  return useQuery({
    queryKey: [...PEDIDOS_KEY, { page, size }] as const,
    queryFn: async () => {
      const params = new URLSearchParams()
      params.set('page', String(page))
      params.set('size', String(size))
      const { data } = await api.get<PaginatedResponse<PedidoListItem>>(
        `/api/v1/pedidos?${params}`
      )
      return data
    },
  })
}

// ---------------------------------------------------------------------------
// usePedido — GET /api/v1/pedidos/:id
// ---------------------------------------------------------------------------

export function usePedido(id: number | null) {
  return useQuery({
    queryKey: [...PEDIDOS_KEY, id] as const,
    queryFn: async () => {
      const { data } = await api.get<Pedido>(`/api/v1/pedidos/${id}`)
      return data
    },
    enabled: id !== null,
  })
}
