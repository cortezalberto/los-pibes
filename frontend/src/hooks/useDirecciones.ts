import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '@/shared/api/axios'
import type { DireccionEntrega } from '@/types'

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------

const DIRECCIONES_KEY = ['direcciones'] as const

// ---------------------------------------------------------------------------
// useDirecciones — GET /api/v1/direcciones
// ---------------------------------------------------------------------------

export function useDirecciones() {
  return useQuery({
    queryKey: DIRECCIONES_KEY,
    queryFn: async () => {
      const response = await api.get<DireccionEntrega[]>('/api/v1/direcciones')
      return response.data
    },
  })
}

// ---------------------------------------------------------------------------
// useCreateDireccion — POST /api/v1/direcciones
// ---------------------------------------------------------------------------

interface CreateDireccionPayload {
  alias?: string | null
  calle: string
  numero?: string | null
  piso?: string | null
  departamento?: string | null
  ciudad: string
  codigo_postal: string
  referencia?: string | null
}

export function useCreateDireccion() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: CreateDireccionPayload) => {
      const response = await api.post<DireccionEntrega>(
        '/api/v1/direcciones',
        payload
      )
      return response.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DIRECCIONES_KEY })
    },
  })
}

// ---------------------------------------------------------------------------
// useUpdateDireccion — PATCH /api/v1/direcciones/:id
// ---------------------------------------------------------------------------

interface UpdateDireccionPayload {
  id: number
  alias?: string | null
  calle?: string
  numero?: string | null
  piso?: string | null
  departamento?: string | null
  ciudad?: string
  codigo_postal?: string
  referencia?: string | null
}

export function useUpdateDireccion() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, ...payload }: UpdateDireccionPayload) => {
      const response = await api.patch<DireccionEntrega>(
        `/api/v1/direcciones/${id}`,
        payload
      )
      return response.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DIRECCIONES_KEY })
    },
  })
}

// ---------------------------------------------------------------------------
// useDeleteDireccion — DELETE /api/v1/direcciones/:id
// ---------------------------------------------------------------------------

export function useDeleteDireccion() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/v1/direcciones/${id}`)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DIRECCIONES_KEY })
    },
  })
}

// ---------------------------------------------------------------------------
// useSetDefaultDireccion — PATCH /api/v1/direcciones/:id/predeterminada
// ---------------------------------------------------------------------------

export function useSetDefaultDireccion() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: number) => {
      const response = await api.patch<DireccionEntrega>(
        `/api/v1/direcciones/${id}/predeterminada`
      )
      return response.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DIRECCIONES_KEY })
    },
  })
}
