import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import {
  useAuthStore,
  selectIsAuthenticated,
  selectUserRoles,
} from '@/shared/stores/authStore'

interface Props {
  children: ReactNode
  roles?: string[]
}

export function ProtectedRoute({ children, roles }: Props) {
  const isAuthenticated = useAuthStore(selectIsAuthenticated)
  const userRoles = useAuthStore(selectUserRoles)

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (roles && roles.length > 0) {
    const hasRequiredRole = roles.some((role) => userRoles.includes(role))
    if (!hasRequiredRole) {
      return (
        <div className="flex min-h-screen items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-red-600">No autorizado</h1>
            <p className="mt-2 text-gray-600">
              No tenés permisos para acceder a esta página.
            </p>
          </div>
        </div>
      )
    }
  }

  return <>{children}</>
}
