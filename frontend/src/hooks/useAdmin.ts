import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '@/shared/api/axios'
import type { PaginatedResponse } from '@/types'

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------

const ADMIN_USERS_KEY = ['admin', 'users'] as const
const ADMIN_METRICS_KEY = ['admin', 'metrics'] as const
const ADMIN_CONFIG_KEY = ['admin', 'config'] as const

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AdminUsuario {
  id: number
  nombre: string
  apellido: string
  email: string
  telefono: string | null
  activo: boolean
  creado_en: string
  roles: string[]
}

export interface MetricsData {
  total_ventas: number
  total_pedidos: number
  pedidos_por_estado: Record<string, number>
  total_usuarios: number
  top_productos: Array<{
    producto_id: number
    nombre: string
    total_vendido: number
  }>
}

export interface ConfigItem {
  id: number
  clave: string
  valor: string
  descripcion: string | null
  actualizado_en: string
}

// ---------------------------------------------------------------------------
// useAdminUsers — GET /api/v1/admin/usuarios (paginated)
// ---------------------------------------------------------------------------

export function useAdminUsers(page = 1, size = 20) {
  return useQuery({
    queryKey: [...ADMIN_USERS_KEY, { page, size }] as const,
    queryFn: async () => {
      const params = new URLSearchParams()
      params.set('page', String(page))
      params.set('size', String(size))
      const { data } = await api.get<PaginatedResponse<AdminUsuario>>(
        `/api/v1/admin/usuarios?${params}`
      )
      return data
    },
  })
}

// ---------------------------------------------------------------------------
// useToggleActive — PATCH /api/v1/admin/usuarios/:id/toggle-active
// ---------------------------------------------------------------------------

export function useToggleActive() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (userId: number) => {
      const { data } = await api.patch<AdminUsuario>(
        `/api/v1/admin/usuarios/${userId}/toggle-active`
      )
      return data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_USERS_KEY })
    },
  })
}

// ---------------------------------------------------------------------------
// useUpdateRoles — PATCH /api/v1/admin/usuarios/:id/roles
// ---------------------------------------------------------------------------

export function useUpdateRoles() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      userId,
      roles,
    }: {
      userId: number
      roles: string[]
    }) => {
      const { data } = await api.patch<AdminUsuario>(
        `/api/v1/admin/usuarios/${userId}/roles`,
        { roles }
      )
      return data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_USERS_KEY })
    },
  })
}

// ---------------------------------------------------------------------------
// useMetrics — GET /api/v1/admin/metrics
// ---------------------------------------------------------------------------

export function useMetrics() {
  return useQuery({
    queryKey: ADMIN_METRICS_KEY,
    queryFn: async () => {
      const { data } = await api.get<MetricsData>('/api/v1/admin/metrics')
      return data
    },
  })
}

// ---------------------------------------------------------------------------
// useConfig — GET /api/v1/admin/config
// ---------------------------------------------------------------------------

export function useConfig() {
  return useQuery({
    queryKey: ADMIN_CONFIG_KEY,
    queryFn: async () => {
      const { data } = await api.get<ConfigItem[]>('/api/v1/admin/config')
      return data
    },
  })
}

// ---------------------------------------------------------------------------
// useUpdateConfig — PATCH /api/v1/admin/config/:id
// ---------------------------------------------------------------------------

export function useUpdateConfig() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, valor }: { id: number; valor: string }) => {
      const { data } = await api.patch<ConfigItem>(
        `/api/v1/admin/config/${id}`,
        { valor }
      )
      return data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_CONFIG_KEY })
    },
  })
}
