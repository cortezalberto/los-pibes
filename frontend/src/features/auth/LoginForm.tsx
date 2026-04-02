import { useActionState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLogin } from '@/hooks/useAuth'

interface FormState {
  errors?: Partial<Record<'email' | 'password' | 'general', string>>
  isSuccess?: boolean
}

const initialState: FormState = { isSuccess: false }

export function LoginForm() {
  const navigate = useNavigate()
  const loginMutation = useLogin()

  const submitAction = useCallback(
    async (_prev: FormState, formData: FormData): Promise<FormState> => {
      const email = formData.get('email') as string
      const password = formData.get('password') as string

      // Client-side validation
      const errors: FormState['errors'] = {}
      if (!email.trim()) errors.email = 'El email es requerido'
      if (!password) errors.password = 'La contraseña es requerida'

      if (Object.keys(errors).length > 0) {
        return { errors, isSuccess: false }
      }

      try {
        await loginMutation.mutateAsync({ email, password })
        return { isSuccess: true }
      } catch (error: unknown) {
        const apiError = error as { response?: { data?: { detail?: string } } }
        const message =
          apiError.response?.data?.detail ?? 'Error al iniciar sesión'
        return { errors: { general: message }, isSuccess: false }
      }
    },
    [loginMutation]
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
          autoComplete="current-password"
          required
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
        />
        {state.errors?.password && (
          <span className="text-sm text-red-600">{state.errors.password}</span>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50"
      >
        {isPending ? 'Ingresando...' : 'Iniciar Sesión'}
      </button>
    </form>
  )
}
