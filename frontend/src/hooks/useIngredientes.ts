import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '@/shared/api/axios'
import type { Ingrediente } from '@/types'

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------

const INGREDIENTES_KEY = ['ingredientes'] as const

// ---------------------------------------------------------------------------
// useIngredientes — GET /api/v1/ingredientes(?es_alergeno=true)
// ---------------------------------------------------------------------------

export function useIngredientes(esAlergeno?: boolean) {
  return useQuery({
    queryKey: [...INGREDIENTES_KEY, { esAlergeno }] as const,
    queryFn: async () => {
      const params = esAlergeno !== undefined
        ? { es_alergeno: esAlergeno }
        : undefined
      const response = await api.get<Ingrediente[]>(
        '/api/v1/ingredientes',
        { params }
      )
      return response.data
    },
  })
}

// ---------------------------------------------------------------------------
// useCreateIngrediente — POST /api/v1/ingredientes
// ---------------------------------------------------------------------------

interface CreateIngredientePayload {
  nombre: string
  descripcion?: string | null
  es_alergeno: boolean
}

export function useCreateIngrediente() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: CreateIngredientePayload) => {
      const response = await api.post<Ingrediente>(
        '/api/v1/ingredientes',
        payload
      )
      return response.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: INGREDIENTES_KEY })
    },
  })
}

// ---------------------------------------------------------------------------
// useUpdateIngrediente — PATCH /api/v1/ingredientes/:id
// ---------------------------------------------------------------------------

interface UpdateIngredientePayload {
  id: number
  nombre?: string
  descripcion?: string | null
  es_alergeno?: boolean
}

export function useUpdateIngrediente() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, ...payload }: UpdateIngredientePayload) => {
      const response = await api.patch<Ingrediente>(
        `/api/v1/ingredientes/${id}`,
        payload
      )
      return response.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: INGREDIENTES_KEY })
    },
  })
}

// ---------------------------------------------------------------------------
// useDeleteIngrediente — DELETE /api/v1/ingredientes/:id
// ---------------------------------------------------------------------------

export function useDeleteIngrediente() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/v1/ingredientes/${id}`)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: INGREDIENTES_KEY })
    },
  })
}
