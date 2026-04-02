import { useActionState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useRegister } from '@/hooks/useAuth'

interface FormState {
  errors?: Partial<
    Record<
      'nombre' | 'apellido' | 'email' | 'password' | 'confirmPassword' | 'general',
      string
    >
  >
  isSuccess?: boolean
}

const initialState: FormState = { isSuccess: false }

export function RegisterForm() {
  const navigate = useNavigate()
  const registerMutation = useRegister()

  const submitAction = useCallback(
    async (_prev: FormState, formData: FormData): Promise<FormState> => {
      const nombre = formData.get('nombre') as string
      const apellido = formData.get('apellido') as string
      const email = formData.get('email') as string
      const password = formData.get('password') as string
      const confirmPassword = formData.get('confirmPassword') as string

      // Client-side validation
      const errors: FormState['errors'] = {}
      if (!nombre.trim()) errors.nombre = 'El nombre es requerido'
      if (!apellido.trim()) errors.apellido = 'El apellido es requerido'
      if (!email.trim()) errors.email = 'El email es requerido'
      if (!password) errors.password = 'La contraseña es requerida'
      if (password.length < 8)
        errors.password = 'La contraseña debe tener al menos 8 caracteres'
      if (password !== confirmPassword)
        errors.confirmPassword = 'Las contraseñas no coinciden'

      if (Object.keys(errors).length > 0) {
        return { errors, isSuccess: false }
      }

      try {
        await registerMutation.mutateAsync({
          nombre,
          apellido,
          email,
          password,
        })
        return { isSuccess: true }
      } catch (error: unknown) {
        const apiError = error as { response?: { data?: { detail?: string } } }
        const message =
          apiError.response?.data?.detail ?? 'Error al registrarse'
        return { errors: { general: message }, isSuccess: false }
      }
    },
    [registerMutation]
  )

  const [state, formAction, isPending] = useActionState(
    submitAction,
    initialState
  )

  useEffect(() => {
    if (state.isSuccess) {
      navigate('/catalogo')
    }
  }, [state.isSuccess, navigate])

  return (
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
            autoComplete="given-name"
            required
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          />
          {state.errors?.nombre && (
            <span className="text-sm text-red-600">{state.errors.nombre}</span>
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
            autoComplete="family-name"
            required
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
          htmlFor="email"
          className="block text-sm font-medium text-gray-700"
        >
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
        />
        {state.errors?.email && (
          <span className="text-sm text-red-600">{state.errors.email}</span>
        )}
      </div>

      <div>
        <label
          htmlFor="password"
          className="block text-sm font-medium text-gray-700"
        >
          Contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
        />
        {state.errors?.password && (
          <span className="text-sm text-red-600">{state.errors.password}</span>
        )}
      </div>

      <div>
        <label
          htmlFor="confirmPassword"
          className="block text-sm font-medium text-gray-700"
        >
          Confirmar Contraseña
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
        />
        {state.errors?.confirmPassword && (
          <span className="text-sm text-red-600">
            {state.errors.confirmPassword}
          </span>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50"
      >
        {isPending ? 'Registrando...' : 'Registrarse'}
      </button>
    </form>
  )
}
