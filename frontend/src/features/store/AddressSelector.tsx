import { useActionState, useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useDirecciones, useCreateDireccion } from '@/hooks/useDirecciones'
import type { DireccionEntrega } from '@/types'

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface Props {
  selectedId: number | null
  onChange: (id: number) => void
}

// ---------------------------------------------------------------------------
// Inline address form state
// ---------------------------------------------------------------------------

interface FormState {
  errors?: Partial<Record<'calle' | 'ciudad' | 'codigo_postal' | 'general', string>>
  isSuccess?: boolean
  newId?: number
}

const initialFormState: FormState = { isSuccess: false }

// ---------------------------------------------------------------------------
// InlineAddressForm
// ---------------------------------------------------------------------------

function InlineAddressForm({
  onClose,
  onCreated,
}: {
  onClose: () => void
  onCreated: (id: number) => void
}) {
  const createMutation = useCreateDireccion()

  const submitAction = useCallback(
    async (_prev: FormState, formData: FormData): Promise<FormState> => {
      const alias = (formData.get('alias') as string).trim() || null
      const calle = (formData.get('calle') as string).trim()
      const numero = (formData.get('numero') as string).trim() || null
      const piso = (formData.get('piso') as string).trim() || null
      const departamento =
        (formData.get('departamento') as string).trim() || null
      const ciudad = (formData.get('ciudad') as string).trim()
      const codigo_postal = (formData.get('codigo_postal') as string).trim()
      const referencia = (formData.get('referencia') as string).trim() || null

      const errors: FormState['errors'] = {}
      if (!calle) errors.calle = 'La calle es requerida'
      if (!ciudad) errors.ciudad = 'La ciudad es requerida'
      if (!codigo_postal) errors.codigo_postal = 'El código postal es requerido'

      if (Object.keys(errors).length > 0) {
        return { errors, isSuccess: false }
      }

      try {
        const result = await createMutation.mutateAsync({
          alias,
          calle,
          numero,
          piso,
          departamento,
          ciudad,
          codigo_postal,
          referencia,
        })
        return { isSuccess: true, newId: result.id }
      } catch (error: unknown) {
        const apiError = error as {
          response?: { data?: { detail?: string } }
        }
        const message =
          apiError.response?.data?.detail ?? 'Error al guardar dirección'
        return { errors: { general: message }, isSuccess: false }
      }
    },
    [createMutation]
  )

  const [state, formAction, isPending] = useActionState(
    submitAction,
    initialFormState
  )

  useEffect(() => {
    if (state.isSuccess && state.newId) {
      toast.success('Dirección creada correctamente')
      onCreated(state.newId)
      onClose()
    }
  }, [state.isSuccess, state.newId, onCreated, onClose])

  return (
    <form action={formAction} className="mt-4 space-y-3 rounded-md border border-gray-200 bg-gray-50 p-4">
      <h3 className="text-sm font-semibold text-gray-700">Nueva dirección</h3>

      {state.errors?.general && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {state.errors.general}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="addr-alias" className="block text-xs font-medium text-gray-600">
            Alias (opcional)
          </label>
          <input
            id="addr-alias"
            name="alias"
            type="text"
            placeholder="Ej: Casa"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label htmlFor="addr-calle" className="block text-xs font-medium text-gray-600">
            Calle *
          </label>
          <input
            id="addr-calle"
            name="calle"
            type="text"
            required
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          />
          {state.errors?.calle && (
            <span className="text-xs text-red-600">{state.errors.calle}</span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="addr-numero" className="block text-xs font-medium text-gray-600">
            Número
          </label>
          <input
            id="addr-numero"
            name="numero"
            type="text"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label htmlFor="addr-piso" className="block text-xs font-medium text-gray-600">
            Piso
          </label>
          <input
            id="addr-piso"
            name="piso"
            type="text"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label htmlFor="addr-depto" className="block text-xs font-medium text-gray-600">
            Depto
          </label>
          <input
            id="addr-depto"
            name="departamento"
            type="text"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="addr-ciudad" className="block text-xs font-medium text-gray-600">
            Ciudad *
          </label>
          <input
            id="addr-ciudad"
            name="ciudad"
            type="text"
            required
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          />
          {state.errors?.ciudad && (
            <span className="text-xs text-red-600">{state.errors.ciudad}</span>
          )}
        </div>
        <div>
          <label htmlFor="addr-cp" className="block text-xs font-medium text-gray-600">
            Código Postal *
          </label>
          <input
            id="addr-cp"
            name="codigo_postal"
            type="text"
            required
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          />
          {state.errors?.codigo_postal && (
            <span className="text-xs text-red-600">{state.errors.codigo_postal}</span>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="addr-ref" className="block text-xs font-medium text-gray-600">
          Referencia (opcional)
        </label>
        <input
          id="addr-ref"
          name="referencia"
          type="text"
          placeholder="Ej: Timbre 3B"
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
        />
      </div>

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50"
        >
          {isPending ? 'Guardando...' : 'Crear dirección'}
        </button>
      </div>
    </form>
  )
}

// ---------------------------------------------------------------------------
// AddressSelector
// ---------------------------------------------------------------------------

function formatAddress(dir: DireccionEntrega): string {
  const parts = [
    dir.calle,
    dir.numero,
    dir.piso ? `Piso ${dir.piso}` : null,
    dir.departamento ? `Depto ${dir.departamento}` : null,
    dir.ciudad,
    `CP ${dir.codigo_postal}`,
  ].filter(Boolean)
  return parts.join(', ')
}

export function AddressSelector({ selectedId, onChange }: Props) {
  const { data: direcciones, isLoading } = useDirecciones()
  const [showForm, setShowForm] = useState(false)

  const list = direcciones ?? []

  // Auto-select default address on load
  useEffect(() => {
    if (selectedId === null && list.length > 0) {
      const defaultAddr = list.find((d) => d.es_predeterminada)
      const target = defaultAddr ?? list[0]
      onChange(target.id)
    }
  }, [selectedId, list, onChange])

  const handleCreated = useCallback(
    (newId: number) => {
      onChange(newId)
    },
    [onChange]
  )

  const handleCloseForm = useCallback(() => {
    setShowForm(false)
  }, [])

  if (isLoading) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <p className="text-sm text-gray-500">Cargando direcciones...</p>
      </div>
    )
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">
        Dirección de entrega
      </h2>

      {list.length === 0 && !showForm ? (
        <div>
          <p className="mb-3 text-sm text-gray-500">
            No tenés direcciones guardadas. Creá una para continuar.
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
          >
            Agregar nueva dirección
          </button>
        </div>
      ) : (
        <>
          <div className="space-y-2">
            {list.map((dir) => (
              <label
                key={dir.id}
                className={`flex cursor-pointer items-start gap-3 rounded-md border p-3 transition-colors ${
                  selectedId === dir.id
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <input
                  type="radio"
                  name="direccion"
                  value={dir.id}
                  checked={selectedId === dir.id}
                  onChange={() => onChange(dir.id)}
                  className="mt-1 h-4 w-4 border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {dir.alias && (
                      <span className="text-sm font-semibold text-gray-900">
                        {dir.alias}
                      </span>
                    )}
                    {dir.es_predeterminada && (
                      <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">
                        Predeterminada
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">
                    {formatAddress(dir)}
                  </p>
                </div>
              </label>
            ))}
          </div>

          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="mt-3 text-sm font-medium text-indigo-600 hover:text-indigo-500"
            >
              + Agregar nueva dirección
            </button>
          )}
        </>
      )}

      {showForm && (
        <InlineAddressForm
          onClose={handleCloseForm}
          onCreated={handleCreated}
        />
      )}
    </div>
  )
}
