import { lazy, Suspense } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { Layout } from '@/app/Layout'
import { ProtectedRoute } from '@/features/auth/ProtectedRoute'

// Lazy-loaded pages
const CatalogoPage = lazy(() => import('@/pages/CatalogoPage'))
const CheckoutPage = lazy(() => import('@/pages/CheckoutPage'))
const MisPedidosPage = lazy(() => import('@/pages/MisPedidosPage'))
const PedidoDetailPage = lazy(() => import('@/pages/PedidoDetailPage'))
const LoginPage = lazy(() => import('@/pages/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/RegisterPage'))
const PerfilPage = lazy(() => import('@/pages/PerfilPage'))
const DashboardPage = lazy(() => import('@/pages/admin/DashboardPage'))
const PedidosAdminPage = lazy(() => import('@/pages/admin/PedidosAdminPage'))
const CategoriasPage = lazy(() => import('@/pages/admin/CategoriasPage'))
const IngredientesPage = lazy(() => import('@/pages/admin/IngredientesPage'))
const ProductosPage = lazy(() => import('@/pages/admin/ProductosPage'))
const OrderConfirmationPage = lazy(() => import('@/pages/OrderConfirmationPage'))
const PaymentResultPage = lazy(() => import('@/pages/PaymentResultPage'))
const UsuariosPage = lazy(() => import('@/pages/admin/UsuariosPage'))
const ConfigPage = lazy(() => import('@/pages/admin/ConfigPage'))

function SuspenseWrapper({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <p className="text-lg text-gray-500">Cargando...</p>
        </div>
      }
    >
      {children}
    </Suspense>
  )
}

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      // Public routes
      {
        path: '/',
        element: (
          <SuspenseWrapper>
            <CatalogoPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: '/catalogo',
        element: (
          <SuspenseWrapper>
            <CatalogoPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: '/login',
        element: (
          <SuspenseWrapper>
            <LoginPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: '/register',
        element: (
          <SuspenseWrapper>
            <RegisterPage />
          </SuspenseWrapper>
        ),
      },

      // Protected routes — requires authentication
      {
        path: '/checkout',
        element: (
          <SuspenseWrapper>
            <ProtectedRoute>
              <CheckoutPage />
            </ProtectedRoute>
          </SuspenseWrapper>
        ),
      },
      {
        path: '/order-confirmation/:id',
        element: (
          <SuspenseWrapper>
            <ProtectedRoute>
              <OrderConfirmationPage />
            </ProtectedRoute>
          </SuspenseWrapper>
        ),
      },
      {
        path: '/payment-result',
        element: (
          <SuspenseWrapper>
            <PaymentResultPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: '/mis-pedidos',
        element: (
          <SuspenseWrapper>
            <ProtectedRoute>
              <MisPedidosPage />
            </ProtectedRoute>
          </SuspenseWrapper>
        ),
      },
      {
        path: '/mis-pedidos/:id',
        element: (
          <SuspenseWrapper>
            <ProtectedRoute>
              <PedidoDetailPage />
            </ProtectedRoute>
          </SuspenseWrapper>
        ),
      },
      {
        path: '/perfil',
        element: (
          <SuspenseWrapper>
            <ProtectedRoute>
              <PerfilPage />
            </ProtectedRoute>
          </SuspenseWrapper>
        ),
      },

      // Protected routes — requires ADMIN role
      {
        path: '/admin/dashboard',
        element: (
          <SuspenseWrapper>
            <ProtectedRoute roles={['ADMIN']}>
              <DashboardPage />
            </ProtectedRoute>
          </SuspenseWrapper>
        ),
      },
      {
        path: '/admin/pedidos',
        element: (
          <SuspenseWrapper>
            <ProtectedRoute roles={['ADMIN']}>
              <PedidosAdminPage />
            </ProtectedRoute>
          </SuspenseWrapper>
        ),
      },
      {
        path: '/admin/categorias',
        element: (
          <SuspenseWrapper>
            <ProtectedRoute roles={['ADMIN', 'STOCK']}>
              <CategoriasPage />
            </ProtectedRoute>
          </SuspenseWrapper>
        ),
      },
      {
        path: '/admin/ingredientes',
        element: (
          <SuspenseWrapper>
            <ProtectedRoute roles={['ADMIN', 'STOCK']}>
              <IngredientesPage />
            </ProtectedRoute>
          </SuspenseWrapper>
        ),
      },
      {
        path: '/admin/productos',
        element: (
          <SuspenseWrapper>
            <ProtectedRoute roles={['ADMIN', 'STOCK']}>
              <ProductosPage />
            </ProtectedRoute>
          </SuspenseWrapper>
        ),
      },
      {
        path: '/admin/usuarios',
        element: (
          <SuspenseWrapper>
            <ProtectedRoute roles={['ADMIN']}>
              <UsuariosPage />
            </ProtectedRoute>
          </SuspenseWrapper>
        ),
      },
      {
        path: '/admin/config',
        element: (
          <SuspenseWrapper>
            <ProtectedRoute roles={['ADMIN']}>
              <ConfigPage />
            </ProtectedRoute>
          </SuspenseWrapper>
        ),
      },
    ],
  },
])

export function AppRouter() {
  return <RouterProvider router={router} />
}
