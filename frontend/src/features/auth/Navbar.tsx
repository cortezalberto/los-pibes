import { Link } from 'react-router-dom'
import {
  useAuthStore,
  selectIsAuthenticated,
  selectUsuario,
  selectUserRoles,
} from '@/shared/stores/authStore'
import {
  useCartStore,
  selectTotalItems,
} from '@/shared/stores/cartStore'
import {
  useUiStore,
  selectToggleCart,
} from '@/shared/stores/uiStore'
import { useLogout } from '@/hooks/useAuth'

export function Navbar() {
  const isAuthenticated = useAuthStore(selectIsAuthenticated)
  const usuario = useAuthStore(selectUsuario)
  const userRoles = useAuthStore(selectUserRoles)
  const logoutMutation = useLogout()

  const totalItems = useCartStore(selectTotalItems)
  const toggleCart = useUiStore(selectToggleCart)

  const isAdmin = userRoles.includes('ADMIN')
  const isStock = userRoles.includes('STOCK')
  const canManageCatalog = isAdmin || isStock

  const handleLogout = () => {
    logoutMutation.mutate()
  }

  return (
    <nav className="border-b border-gray-200 bg-white shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/catalogo" className="text-xl font-bold text-indigo-600">
              Food Store
            </Link>
            <Link
              to="/catalogo"
              className="text-sm font-medium text-gray-700 hover:text-indigo-600"
            >
              Catálogo
            </Link>

            {isAuthenticated && (
              <Link
                to="/mis-pedidos"
                className="text-sm font-medium text-gray-700 hover:text-indigo-600"
              >
                Mis Pedidos
              </Link>
            )}

            {isAdmin && (
              <>
                <Link
                  to="/admin/dashboard"
                  className="text-sm font-medium text-gray-700 hover:text-indigo-600"
                >
                  Dashboard
                </Link>
                <Link
                  to="/admin/pedidos"
                  className="text-sm font-medium text-gray-700 hover:text-indigo-600"
                >
                  Pedidos
                </Link>
                <Link
                  to="/admin/usuarios"
                  className="text-sm font-medium text-gray-700 hover:text-indigo-600"
                >
                  Usuarios
                </Link>
                <Link
                  to="/admin/config"
                  className="text-sm font-medium text-gray-700 hover:text-indigo-600"
                >
                  Config
                </Link>
              </>
            )}

            {canManageCatalog && (
              <>
                <Link
                  to="/admin/productos"
                  className="text-sm font-medium text-gray-700 hover:text-indigo-600"
                >
                  Productos
                </Link>
                <Link
                  to="/admin/categorias"
                  className="text-sm font-medium text-gray-700 hover:text-indigo-600"
                >
                  Categorías
                </Link>
                <Link
                  to="/admin/ingredientes"
                  className="text-sm font-medium text-gray-700 hover:text-indigo-600"
                >
                  Ingredientes
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-4">
            {/* Cart icon */}
            <button
              onClick={toggleCart}
              className="relative rounded-md p-1 text-gray-600 hover:text-indigo-600"
              aria-label="Abrir carrito"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z"
                />
              </svg>
              {totalItems() > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                  {totalItems()}
                </span>
              )}
            </button>

            {isAuthenticated ? (
              <>
                <Link
                  to="/perfil"
                  className="text-sm font-medium text-gray-700 hover:text-indigo-600"
                >
                  {usuario?.nombre} {usuario?.apellido}
                </Link>
                <button
                  onClick={handleLogout}
                  disabled={logoutMutation.isPending}
                  className="text-sm font-medium text-red-600 hover:text-red-500 disabled:opacity-50"
                >
                  {logoutMutation.isPending ? 'Saliendo...' : 'Cerrar Sesión'}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium text-gray-700 hover:text-indigo-600"
                >
                  Iniciar Sesión
                </Link>
                <Link
                  to="/register"
                  className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
                >
                  Registrarse
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
