import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '@/shared/api/axios'
import type { Usuario } from '@/types'
import { useAuthStore } from '@/shared/stores/authStore'

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------

const PROFILE_KEY = ['profile', 'me'] as const

// ---------------------------------------------------------------------------
// useProfile — GET /api/v1/usuarios/me
// ---------------------------------------------------------------------------

export function useProfile() {
  return useQuery({
    queryKey: PROFILE_KEY,
    queryFn: async () => {
      const response = await api.get<Usuario>('/api/v1/usuarios/me')
      return response.data
    },
  })
}

// ---------------------------------------------------------------------------
// useUpdateProfile — PATCH /api/v1/usuarios/me
// ---------------------------------------------------------------------------

interface UpdateProfilePayload {
  nombre?: string
  apellido?: string
  telefono?: string | null
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: UpdateProfilePayload) => {
      const response = await api.patch<Usuario>(
        '/api/v1/usuarios/me',
        payload
      )
      return response.data
    },
    onSuccess: (updatedUser) => {
      void queryClient.invalidateQueries({ queryKey: PROFILE_KEY })
      // Sync auth store with updated user data
      const state = useAuthStore.getState()
      if (state.accessToken && state.refreshToken) {
        state.login(state.accessToken, state.refreshToken, updatedUser)
      }
    },
  })
}

// ---------------------------------------------------------------------------
// useChangePassword — PATCH /api/v1/usuarios/me/password
// ---------------------------------------------------------------------------

interface ChangePasswordPayload {
  current_password: string
  new_password: string
}

export function useChangePassword() {
  return useMutation({
    mutationFn: async (payload: ChangePasswordPayload) => {
      await api.patch('/api/v1/usuarios/me/password', payload)
    },
  })
}
