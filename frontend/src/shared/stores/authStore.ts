import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Usuario } from '@/types'

const EMPTY_ROLES: string[] = []

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  usuario: Usuario | null
  isAuthenticated: boolean
  login: (accessToken: string, refreshToken: string, usuario: Usuario) => void
  updateTokens: (accessToken: string, refreshToken: string) => void
  logout: () => void
  reset: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      usuario: null,
      isAuthenticated: false,

      login: (accessToken, refreshToken, usuario) =>
        set({ accessToken, refreshToken, usuario, isAuthenticated: true }),

      updateTokens: (accessToken, refreshToken) =>
        set({ accessToken, refreshToken }),

      logout: () =>
        set({
          accessToken: null,
          refreshToken: null,
          usuario: null,
          isAuthenticated: false,
        }),

      reset: () =>
        set({
          accessToken: null,
          refreshToken: null,
          usuario: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: 'foodstore-auth',
      version: 2,
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        usuario: state.usuario,
      }),
    }
  )
)

// Named selectors — NEVER destructure from store
export const selectAccessToken = (s: AuthState) => s.accessToken
export const selectRefreshToken = (s: AuthState) => s.refreshToken
export const selectUsuario = (s: AuthState) => s.usuario
export const selectIsAuthenticated = (s: AuthState) => s.isAuthenticated
export const selectLogin = (s: AuthState) => s.login
export const selectLogout = (s: AuthState) => s.logout
export const selectUserRoles = (s: AuthState) => s.usuario?.roles ?? EMPTY_ROLES
