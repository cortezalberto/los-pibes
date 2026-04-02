import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '@/shared/api/axios'
import type { Producto, PaginatedResponse } from '@/types'

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------

const PRODUCTOS_KEY = ['productos'] as const

// ---------------------------------------------------------------------------
// Filters
// ---------------------------------------------------------------------------

export interface ProductoFilters {
  page?: number
  size?: number
  categoria_id?: number
  nombre?: string
  excluir_alergenos?: boolean
}

// ---------------------------------------------------------------------------
// useProductos — GET /api/v1/productos (paginated, filterable)
// ---------------------------------------------------------------------------

export function useProductos(filters: ProductoFilters = {}) {
  return useQuery({
    queryKey: [...PRODUCTOS_KEY, filters] as const,
    queryFn: async () => {
      const params = new URLSearchParams()
      if (filters.page) params.set('page', String(filters.page))
      if (filters.size) params.set('size', String(filters.size))
      if (filters.categoria_id) params.set('categoria_id', String(filters.categoria_id))
      if (filters.nombre) params.set('nombre', filters.nombre)
      if (filters.excluir_alergenos) params.set('excluir_alergenos', 'true')
      const { data } = await api.get<PaginatedResponse<Producto>>(
        `/api/v1/productos?${params}`
      )
      return data
    },
  })
}

// ---------------------------------------------------------------------------
// useProducto — GET /api/v1/productos/:id
// ---------------------------------------------------------------------------

export function useProducto(id: number | null) {
  return useQuery({
    queryKey: [...PRODUCTOS_KEY, id] as const,
    queryFn: async () => {
      const { data } = await api.get<Producto>(`/api/v1/productos/${id}`)
      return data
    },
    enabled: id !== null,
  })
}

// ---------------------------------------------------------------------------
// useCreateProducto — POST /api/v1/productos
// ---------------------------------------------------------------------------

interface CreateProductoPayload {
  nombre: string
  descripcion?: string | null
  imagen?: string | null
  precio_base: number
  stock_cantidad: number
  categoria_ids: number[]
  ingredientes: Array<{ ingrediente_id: number; es_removible: boolean }>
}

export function useCreateProducto() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: CreateProductoPayload) => {
      const { data } = await api.post<Producto>('/api/v1/productos', payload)
      return data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PRODUCTOS_KEY })
    },
  })
}

// ---------------------------------------------------------------------------
// useUpdateProducto — PATCH /api/v1/productos/:id
// ---------------------------------------------------------------------------

interface UpdateProductoPayload {
  id: number
  nombre?: string
  descripcion?: string | null
  imagen?: string | null
  precio_base?: number
  stock_cantidad?: number
  categoria_ids?: number[]
  ingredientes?: Array<{ ingrediente_id: number; es_removible: boolean }>
}

export function useUpdateProducto() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, ...payload }: UpdateProductoPayload) => {
      const { data } = await api.patch<Producto>(
        `/api/v1/productos/${id}`,
        payload
      )
      return data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PRODUCTOS_KEY })
    },
  })
}

// ---------------------------------------------------------------------------
// useDeleteProducto — DELETE /api/v1/productos/:id
// ---------------------------------------------------------------------------

export function useDeleteProducto() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/v1/productos/${id}`)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PRODUCTOS_KEY })
    },
  })
}

// ---------------------------------------------------------------------------
// useAdjustStock — PATCH /api/v1/productos/:id/stock
// ---------------------------------------------------------------------------

interface AdjustStockPayload {
  id: number
  stock_cantidad: number
}

export function useAdjustStock() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, stock_cantidad }: AdjustStockPayload) => {
      const { data } = await api.patch<Producto>(
        `/api/v1/productos/${id}/stock`,
        { stock_cantidad }
      )
      return data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PRODUCTOS_KEY })
    },
  })
}
