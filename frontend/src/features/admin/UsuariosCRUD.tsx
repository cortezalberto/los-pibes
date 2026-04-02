import { useState } from 'react'
import toast from 'react-hot-toast'
import { Pagination } from '@/shared/components/Pagination'
import {
  useAdminUsers,
  useToggleActive,
  useUpdateRoles,
} from '@/hooks/useAdmin'
import type { AdminUsuario } from '@/hooks/useAdmin'

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const ALL_ROLES = ['ADMIN', 'STOCK', 'PEDIDOS', 'CLIENT'] as const

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function UsuariosCRUD() {
  const [page, setPage] = useState(1)
  const { data, isLoading } = useAdminUsers(page)
  const toggleMutation = useToggleActive()
  const rolesMutation = useUpdateRoles()

  const [editingUser, setEditingUser] = useState<AdminUsuario | null>(null)
  const [selectedRoles, setSelectedRoles] = useState<string[]>([])

  // -----------------------------------------------------------------------
  // Handlers
  // -----------------------------------------------------------------------

  const handleToggle = async (userId: number) => {
    try {
      const result = await toggleMutation.mutateAsync(userId)
      toast.success(
        result.activo ? 'Usuario activado' : 'Usuario desactivado'
      )
    } catch {
      // toast shown by axios interceptor
    }
  }

  const openRolesModal = (user: AdminUsuario) => {
    setEditingUser(user)
    setSelectedRoles([...user.roles])
  }

  const toggleRole = (role: string) => {
    setSelectedRoles((prev) =>
      prev.includes(role)
        ? prev.filter((r) => r !== role)
        : [...prev, role]
    )
  }

  const handleSaveRoles = async () => {
    if (!editingUser) return
    if (selectedRoles.length === 0) {
      toast.error('Debe asignar al menos un rol')
      return
    }
    try {
      await rolesMutation.mutateAsync({
        userId: editingUser.id,
        roles: selectedRoles,
      })
      toast.success('Roles actualizados')
      setEditingUser(null)
    } catch {
      // toast shown by axios interceptor
    }
  }

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-500">Cargando usuarios...</p>
      </div>
    )
  }

  const users = data?.items ?? []

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          Gestión de Usuarios
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Administrá roles y estado de los usuarios del sistema.
        </p>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-gray-200 shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Nombre
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Roles
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Estado
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {users.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-6 py-8 text-center text-gray-500"
                >
                  No hay usuarios registrados.
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                    {user.nombre} {user.apellido}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                    {user.email}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <div className="flex flex-wrap gap-1">
                      {user.roles.map((role) => (
                        <span
                          key={role}
                          className="inline-flex items-center rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-800"
                        >
                          {role}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        user.activo
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {user.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                    <button
                      onClick={() => handleToggle(user.id)}
                      disabled={toggleMutation.isPending}
                      className={`mr-3 font-medium ${
                        user.activo
                          ? 'text-red-600 hover:text-red-500'
                          : 'text-green-600 hover:text-green-500'
                      } disabled:opacity-50`}
                    >
                      {user.activo ? 'Desactivar' : 'Activar'}
                    </button>
                    <button
                      onClick={() => openRolesModal(user)}
                      className="font-medium text-indigo-600 hover:text-indigo-500"
                    >
                      Roles
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {data && (
        <Pagination page={data.page} pages={data.pages} onPageChange={setPage} />
      )}

      {/* Edit Roles Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl">
            <h3 className="mb-4 text-lg font-semibold text-gray-900">
              Editar Roles — {editingUser.nombre} {editingUser.apellido}
            </h3>

            <div className="space-y-3">
              {ALL_ROLES.map((role) => (
                <label
                  key={role}
                  className="flex items-center gap-3 rounded-md border border-gray-200 p-3 hover:bg-gray-50"
                >
                  <input
                    type="checkbox"
                    checked={selectedRoles.includes(role)}
                    onChange={() => toggleRole(role)}
                    className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    {role}
                  </span>
                </label>
              ))}
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveRoles}
                disabled={rolesMutation.isPending}
                className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50"
              >
                {rolesMutation.isPending ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
