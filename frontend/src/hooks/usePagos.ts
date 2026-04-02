import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '@/shared/api/axios'
import type { Pedido } from '@/types'

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------

const PAGOS_KEY = ['pagos'] as const
const PEDIDOS_KEY = ['pedidos'] as const
const ADMIN_PEDIDOS_KEY = ['admin-pedidos'] as const

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface PreferenceResponse {
  preference_id: string
  init_point: string
}

export interface PaymentStatusResponse {
  pedido_id: number
  mp_status: string
  estado_pedido: string
}

export interface AdminPedidoListItem {
  id: number
  usuario_id: number
  estado_codigo: string
  forma_pago_codigo: string
  total: number
  creado_en: string
  item_count: number
}

export interface PaginatedAdminPedidoResponse {
  items: AdminPedidoListItem[]
  total: number
  page: number
  size: number
  pages: number
}

// ---------------------------------------------------------------------------
// useCreatePreference — POST /api/v1/pagos/preference
// ---------------------------------------------------------------------------

export function useCreatePreference() {
  return useMutation({
    mutationFn: async (pedidoId: number) => {
      const { data } = await api.post<PreferenceResponse>(
        '/api/v1/pagos/preference',
        { pedido_id: pedidoId }
      )
      return data
    },
  })
}

// ---------------------------------------------------------------------------
// usePaymentStatus — GET /api/v1/pagos/:pedidoId/status (polling)
// ---------------------------------------------------------------------------

export function usePaymentStatus(pedidoId: number | null, enabled: boolean) {
  return useQuery({
    queryKey: [...PAGOS_KEY, 'status', pedidoId] as const,
    queryFn: async () => {
      const { data } = await api.get<PaymentStatusResponse>(
        `/api/v1/pagos/${pedidoId}/status`
      )
      return data
    },
    enabled: enabled && pedidoId !== null,
    refetchInterval: enabled ? 5000 : false,
  })
}

// ---------------------------------------------------------------------------
// useAdvanceOrder — PATCH /api/v1/pedidos/:id/avanzar
// ---------------------------------------------------------------------------

export function useAdvanceOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      pedidoId,
      estadoDestino,
      comentario,
    }: {
      pedidoId: number
      estadoDestino: string
      comentario?: string
    }) => {
      const { data } = await api.patch<Pedido>(
        `/api/v1/pedidos/${pedidoId}/avanzar`,
        { estado_destino: estadoDestino, comentario }
      )
      return data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_PEDIDOS_KEY })
      void queryClient.invalidateQueries({ queryKey: PEDIDOS_KEY })
    },
  })
}

// ---------------------------------------------------------------------------
// useCancelOrder — PATCH /api/v1/pedidos/:id/cancelar
// ---------------------------------------------------------------------------

export function useCancelOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      pedidoId,
      comentario,
    }: {
      pedidoId: number
      comentario?: string
    }) => {
      const { data } = await api.patch<Pedido>(
        `/api/v1/pedidos/${pedidoId}/cancelar`,
        { comentario }
      )
      return data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_PEDIDOS_KEY })
      void queryClient.invalidateQueries({ queryKey: PEDIDOS_KEY })
    },
  })
}

// ---------------------------------------------------------------------------
// useAdminOrders — GET /api/v1/pedidos/admin/all (paginated, filterable)
// ---------------------------------------------------------------------------

export function useAdminOrders(page = 1, size = 20, estado?: string) {
  return useQuery({
    queryKey: [...ADMIN_PEDIDOS_KEY, { page, size, estado }] as const,
    queryFn: async () => {
      const params = new URLSearchParams()
      params.set('page', String(page))
      params.set('size', String(size))
      if (estado) params.set('estado', estado)
      const { data } = await api.get<PaginatedAdminPedidoResponse>(
        `/api/v1/pedidos/admin/all?${params}`
      )
      return data
    },
  })
}
