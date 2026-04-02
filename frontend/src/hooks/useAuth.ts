import { useMutation } from '@tanstack/react-query'
import api from '@/shared/api/axios'
import { useAuthStore } from '@/shared/stores/authStore'
import type { Usuario } from '@/types'

// ---------------------------------------------------------------------------
// API response types
// ---------------------------------------------------------------------------

interface LoginResponse {
  access_token: string
  refresh_token: string
  usuario: Usuario
}

interface RegisterResponse {
  access_token: string
  refresh_token: string
  usuario: Usuario
}

interface LoginPayload {
  email: string
  password: string
}

interface RegisterPayload {
  nombre: string
  apellido: string
  email: string
  password: string
}

// ---------------------------------------------------------------------------
// useLogin
// ---------------------------------------------------------------------------

export function useLogin() {
  return useMutation({
    mutationFn: async (payload: LoginPayload) => {
      const response = await api.post<LoginResponse>(
        '/api/v1/auth/login',
        payload
      )
      return response.data
    },
    onSuccess: (data) => {
      useAuthStore
        .getState()
        .login(data.access_token, data.refresh_token, data.usuario)
    },
  })
}

// ---------------------------------------------------------------------------
// useRegister
// ---------------------------------------------------------------------------

export function useRegister() {
  return useMutation({
    mutationFn: async (payload: RegisterPayload) => {
      const response = await api.post<RegisterResponse>(
        '/api/v1/auth/register',
        payload
      )
      return response.data
    },
    onSuccess: (data) => {
      useAuthStore
        .getState()
        .login(data.access_token, data.refresh_token, data.usuario)
    },
  })
}

// ---------------------------------------------------------------------------
// useLogout
// ---------------------------------------------------------------------------

export function useLogout() {
  return useMutation({
    mutationFn: async () => {
      const refreshToken = useAuthStore.getState().refreshToken
      await api.post('/api/v1/auth/logout', {
        refresh_token: refreshToken,
      })
    },
    onSuccess: () => {
      useAuthStore.getState().logout()
    },
    onError: () => {
      // Even if the API call fails, clear local state
      useAuthStore.getState().logout()
    },
  })
}
