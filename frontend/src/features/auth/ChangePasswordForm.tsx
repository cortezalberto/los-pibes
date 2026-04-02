import { useActionState, useCallback, useEffect, useRef } from 'react'
import toast from 'react-hot-toast'
import { useChangePassword } from '@/hooks/useProfile'

// ---------------------------------------------------------------------------
// Form state
// ---------------------------------------------------------------------------

interface FormState {
  errors?: Partial<
    Record<'current_password' | 'new_password' | 'confirm_password' | 'general', string>
  >
  isSuccess?: boolean
}

const initialFormState: FormState = { isSuccess: false }

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ChangePasswordForm() {
  const changePasswordMutation = useChangePassword()
  const formRef = useRef<HTMLFormElement>(null)

  const submitAction = useCallback(
    async (_prev: FormState, formData: FormData): Promise<FormState> => {
      const current_password = formData.get('current_password') as string
      const new_password = formData.get('new_password') as string
      const confirm_password = formData.get('confirm_password') as string

      const errors: FormState['errors'] = {}
      if (!current_password) {
        errors.current_password = 'La contraseña actual es requerida'
      }
      if (!new_password) {
        errors.new_password = 'La nueva contraseña es requerida'
      } else if (new_password.length < 8) {
        errors.new_password =
          'La nueva contraseña debe tener al menos 8 caracteres'
      }
      if (new_password !== confirm_password) {
        errors.confirm_password = 'Las contraseñas no coinciden'
      }

      if (Object.keys(errors).length > 0) {
        return { errors, isSuccess: false }
      }

      try {
        await changePasswordMutation.mutateAsync({
          current_password,
          new_password,
        })
        return { isSuccess: true }
      } catch (error: unknown) {
        const apiError = error as { response?: { data?: { detail?: string } } }
        const message =
          apiError.response?.data?.detail ?? 'Error al cambiar contraseña'
        return { errors: { general: message }, isSuccess: false }
      }
    },
    [changePasswordMutation]
  )

  const [state, formAction, isPending] = useActionState(
    submitAction,
    initialFormState
  )

  useEffect(() => {
    if (state.isSuccess) {
      toast.success('Contraseña actualizada correctamente')
      formRef.current?.reset()
    }
  }, [state.isSuccess])

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">
        Cambiar Contraseña
      </h2>

      <form ref={formRef} action={formAction} className="space-y-4">
        {state.errors?.general && (
          <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">
            {state.errors.general}
          </div>
        )}

        <div>
          <label
            htmlFor="current_password"
            className="block text-sm font-medium text-gray-700"
          >
            Contraseña Actual
          </label>
          <input
            id="current_password"
            name="current_password"
            type="password"
            autoComplete="current-password"
            required
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          />
          {state.errors?.current_password && (
            <span className="text-sm text-red-600">
              {state.errors.current_password}
            </span>
          )}
        </div>

        <div>
          <label
            htmlFor="new_password"
            className="block text-sm font-medium text-gray-700"
          >
            Nueva Contraseña
          </label>
          <input
            id="new_password"
            name="new_password"
            type="password"
            autoComplete="new-password"
            required
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          />
          {state.errors?.new_password && (
            <span className="text-sm text-red-600">
              {state.errors.new_password}
            </span>
          )}
        </div>

        <div>
          <label
            htmlFor="confirm_password"
            className="block text-sm font-medium text-gray-700"
          >
            Confirmar Nueva Contraseña
          </label>
          <input
            id="confirm_password"
            name="confirm_password"
            type="password"
            autoComplete="new-password"
            required
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          />
          {state.errors?.confirm_password && (
            <span className="text-sm text-red-600">
              {state.errors.confirm_password}
            </span>
          )}
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={isPending}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50"
          >
            {isPending ? 'Actualizando...' : 'Cambiar Contraseña'}
          </button>
        </div>
      </form>
    </div>
  )
}
