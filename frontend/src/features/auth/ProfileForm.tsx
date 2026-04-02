import { useActionState, useCallback, useEffect } from 'react'
import toast from 'react-hot-toast'
import { useProfile, useUpdateProfile } from '@/hooks/useProfile'

// ---------------------------------------------------------------------------
// Form state
// ---------------------------------------------------------------------------

interface FormState {
  errors?: Partial<Record<'nombre' | 'apellido' | 'general', string>>
  isSuccess?: boolean
}

const initialFormState: FormState = { isSuccess: false }

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ProfileForm() {
  const { data: profile, isLoading } = useProfile()
  const updateMutation = useUpdateProfile()

  const submitAction = useCallback(
    async (_prev: FormState, formData: FormData): Promise<FormState> => {
      const nombre = (formData.get('nombre') as string).trim()
      const apellido = (formData.get('apellido') as string).trim()
      const telefono = (formData.get('telefono') as string).trim() || null

      const errors: FormState['errors'] = {}
      if (!nombre) errors.nombre = 'El nombre es requerido'
      if (!apellido) errors.apellido = 'El apellido es requerido'

      if (Object.keys(errors).length > 0) {
        return { errors, isSuccess: false }
      }

      try {
        await updateMutation.mutateAsync({ nombre, apellido, telefono })
        return { isSuccess: true }
      } catch (error: unknown) {
        const apiError = error as { response?: { data?: { detail?: string } } }
        const message =
          apiError.response?.data?.detail ?? 'Error al actualizar perfil'
        return { errors: { general: message }, isSuccess: false }
      }
    },
    [updateMutation]
  )

  const [state, formAction, isPending] = useActionState(
    submitAction,
    initialFormState
  )

  useEffect(() => {
    if (state.isSuccess) {
      toast.success('Perfil actualizado correctamente')
    }
  }, [state.isSuccess])

  if (isLoading) {
    return (
      <div className="py-8 text-center text-gray-500">Cargando perfil...</div>
    )
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">
        Datos Personales
      </h2>

      <form action={formAction} className="space-y-4">
        {state.errors?.general && (
          <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">
            {state.errors.general}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="nombre"
              className="block text-sm font-medium text-gray-700"
            >
              Nombre
            </label>
            <input
              id="nombre"
              name="nombre"
              type="text"
              required
              defaultValue={profile?.nombre ?? ''}
              key={profile?.nombre}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            />
            {state.errors?.nombre && (
              <span className="text-sm text-red-600">
                {state.errors.nombre}
              </span>
            )}
          </div>

          <div>
            <label
              htmlFor="apellido"
              className="block text-sm font-medium text-gray-700"
            >
              Apellido
            </label>
            <input
              id="apellido"
              name="apellido"
              type="text"
              required
              defaultValue={profile?.apellido ?? ''}
              key={profile?.apellido}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            />
            {state.errors?.apellido && (
              <span className="text-sm text-red-600">
                {state.errors.apellido}
              </span>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="telefono"
            className="block text-sm font-medium text-gray-700"
          >
            Teléfono
          </label>
          <input
            id="telefono"
            name="telefono"
            type="tel"
            defaultValue={profile?.telefono ?? ''}
            key={profile?.telefono ?? 'tel'}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Email
          </label>
          <input
            type="email"
            value={profile?.email ?? ''}
            disabled
            className="mt-1 block w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-gray-500 sm:text-sm"
          />
          <p className="mt-1 text-xs text-gray-400">
            El email no se puede modificar.
          </p>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={isPending}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50"
          >
            {isPending ? 'Guardando...' : 'Guardar Cambios'}
          </button>
        </div>
      </form>
    </div>
  )
}
