import { ProfileForm } from '@/features/auth/ProfileForm'
import { ChangePasswordForm } from '@/features/auth/ChangePasswordForm'
import { DireccionesManager } from '@/features/auth/DireccionesManager'

export default function PerfilPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-3xl font-bold text-gray-900">Mi Perfil</h1>
      <div className="space-y-6">
        <ProfileForm />
        <ChangePasswordForm />
        <DireccionesManager />
      </div>
    </div>
  )
}
