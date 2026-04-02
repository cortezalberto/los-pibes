import { Outlet } from 'react-router-dom'
import { Navbar } from '@/features/auth/Navbar'
import { CartDrawer } from '@/features/store/CartDrawer'

export function Layout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <CartDrawer />
      <main>
        <Outlet />
      </main>
    </div>
  )
}
