import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '@/shared/api/axios'
import type { Categoria } from '@/types'

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------

const CATEGORIAS_KEY = ['categorias'] as const

// ---------------------------------------------------------------------------
// useCategoriasTree — GET /api/v1/categorias (public, returns tree)
// ---------------------------------------------------------------------------

export function useCategoriasTree() {
  return useQuery({
    queryKey: CATEGORIAS_KEY,
    queryFn: async () => {
      const response = await api.get<Categoria[]>('/api/v1/categorias')
      return response.data
    },
  })
}

// ---------------------------------------------------------------------------
// useCreateCategoria — POST /api/v1/categorias
// ---------------------------------------------------------------------------

interface CreateCategoriaPayload {
  nombre: string
  descripcion?: string | null
  padre_id?: number | null
}

export function useCreateCategoria() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: CreateCategoriaPayload) => {
      const response = await api.post<Categoria>(
        '/api/v1/categorias',
        payload
      )
      return response.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CATEGORIAS_KEY })
    },
  })
}

// ---------------------------------------------------------------------------
// useUpdateCategoria — PATCH /api/v1/categorias/:id
// ---------------------------------------------------------------------------

interface UpdateCategoriaPayload {
  id: number
  nombre?: string
  descripcion?: string | null
  padre_id?: number | null
}

export function useUpdateCategoria() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, ...payload }: UpdateCategoriaPayload) => {
      const response = await api.patch<Categoria>(
        `/api/v1/categorias/${id}`,
        payload
      )
      return response.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CATEGORIAS_KEY })
    },
  })
}

// ---------------------------------------------------------------------------
// useDeleteCategoria — DELETE /api/v1/categorias/:id
// ---------------------------------------------------------------------------

export function useDeleteCategoria() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/v1/categorias/${id}`)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CATEGORIAS_KEY })
    },
  })
}
