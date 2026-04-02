import { useActionState, useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import type { DireccionEntrega } from '@/types'
import {
  useDirecciones,
  useCreateDireccion,
  useUpdateDireccion,
  useDeleteDireccion,
  useSetDefaultDireccion,
} from '@/hooks/useDirecciones'

// ---------------------------------------------------------------------------
// Form state
// ---------------------------------------------------------------------------

interface FormState {
  errors?: Partial<
    Record<'calle' | 'ciudad' | 'codigo_postal' | 'general', string>
  >
  isSuccess?: boolean
}

const initialFormState: FormState = { isSuccess: false }

// ---------------------------------------------------------------------------
// DireccionForm (modal body)
// ---------------------------------------------------------------------------

function DireccionForm({
  direccion,
  onClose,
}: {
  direccion: DireccionEntrega | null
  onClose: () => void
}) {
  const createMutation = useCreateDireccion()
  const updateMutation = useUpdateDireccion()
  const isEditing = direccion !== null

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
        const payload = {
          alias,
          calle,
          numero,
          piso,
          departamento,
          ciudad,
          codigo_postal,
          referencia,
        }

        if (isEditing) {
          await updateMutation.mutateAsync({ id: direccion.id, ...payload })
        } else {
          await createMutation.mutateAsync(payload)
        }
        return { isSuccess: true }
      } catch (error: unknown) {
        const apiError = error as {
          response?: { data?: { detail?: string } }
        }
        const message =
          apiError.response?.data?.detail ?? 'Error al guardar dirección'
        return { errors: { general: message }, isSuccess: false }
      }
    },
    [createMutation, updateMutation, isEditing, direccion]
  )

  const [state, formAction, isPending] = useActionState(
    submitAction,
    initialFormState
  )

  useEffect(() => {
    if (state.isSuccess) {
      toast.success(
        isEditing
          ? 'Dirección actualizada correctamente'
          : 'Dirección creada correctamente'
      )
      onClose()
    }
  }, [state.isSuccess, isEditing, onClose])

  return (
    <form action={formAction} className="space-y-4">
      {state.errors?.general && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {state.errors.general}
        </div>
      )}

      <div>
        <label
          htmlFor="dir-alias"
          className="block text-sm font-medium text-gray-700"
        >
          Alias (opcional)
        </label>
        <input
          id="dir-alias"
          name="alias"
          type="text"
          defaultValue={direccion?.alias ?? ''}
          placeholder="Ej: Casa, Trabajo"
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="dir-calle"
            className="block text-sm font-medium text-gray-700"
          >
            Calle *
          </label>
          <input
            id="dir-calle"
            name="calle"
            type="text"
            required
            defaultValue={direccion?.calle ?? ''}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          />
          {state.errors?.calle && (
            <span className="text-sm text-red-600">{state.errors.calle}</span>
          )}
        </div>

        <div>
          <label
            htmlFor="dir-numero"
            className="block text-sm font-medium text-gray-700"
          >
            Número
          </label>
          <input
            id="dir-numero"
            name="numero"
            type="text"
            defaultValue={direccion?.numero ?? ''}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="dir-piso"
            className="block text-sm font-medium text-gray-700"
          >
            Piso
          </label>
          <input
            id="dir-piso"
            name="piso"
            type="text"
            defaultValue={direccion?.piso ?? ''}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="dir-departamento"
            className="block text-sm font-medium text-gray-700"
          >
            Departamento
          </label>
          <input
            id="dir-departamento"
            name="departamento"
            type="text"
            defaultValue={direccion?.departamento ?? ''}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="dir-ciudad"
            className="block text-sm font-medium text-gray-700"
          >
            Ciudad *
          </label>
          <input
            id="dir-ciudad"
            name="ciudad"
            type="text"
            required
            defaultValue={direccion?.ciudad ?? ''}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          />
          {state.errors?.ciudad && (
            <span className="text-sm text-red-600">{state.errors.ciudad}</span>
          )}
        </div>

        <div>
          <label
            htmlFor="dir-cp"
            className="block text-sm font-medium text-gray-700"
          >
            Código Postal *
          </label>
          <input
            id="dir-cp"
            name="codigo_postal"
            type="text"
            required
            defaultValue={direccion?.codigo_postal ?? ''}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          />
          {state.errors?.codigo_postal && (
            <span className="text-sm text-red-600">
              {state.errors.codigo_postal}
            </span>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="dir-referencia"
          className="block text-sm font-medium text-gray-700"
        >
          Referencia (opcional)
        </label>
        <textarea
          id="dir-referencia"
          name="referencia"
          rows={2}
          defaultValue={direccion?.referencia ?? ''}
          placeholder="Ej: Timbre 3B, portón rojo"
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
        />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onClose}
          className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50"
        >
          {isPending
            ? 'Guardando...'
            : isEditing
              ? 'Actualizar'
              : 'Crear'}
        </button>
      </div>
    </form>
  )
}

// ---------------------------------------------------------------------------
// DireccionesManager
// ---------------------------------------------------------------------------

export function DireccionesManager() {
  const { data: direcciones, isLoading } = useDirecciones()
  const deleteMutation = useDeleteDireccion()
  const setDefaultMutation = useSetDefaultDireccion()

  const [formOpen, setFormOpen] = useState(false)
  const [editingDireccion, setEditingDireccion] =
    useState<DireccionEntrega | null>(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null)

  const handleAdd = () => {
    setEditingDireccion(null)
    setFormOpen(true)
  }

  const handleEdit = (dir: DireccionEntrega) => {
    setEditingDireccion(dir)
    setFormOpen(true)
  }

  const handleCloseForm = useCallback(() => {
    setFormOpen(false)
    setEditingDireccion(null)
  }, [])

  const handleDelete = async (id: number) => {
    if (deleteConfirmId === id) {
      try {
        await deleteMutation.mutateAsync(id)
        toast.success('Dirección eliminada')
      } catch {
        // toast handled by axios interceptor
      }
      setDeleteConfirmId(null)
    } else {
      setDeleteConfirmId(id)
    }
  }

  const handleSetDefault = async (id: number) => {
    try {
      await setDefaultMutation.mutateAsync(id)
      toast.success('Dirección predeterminada actualizada')
    } catch {
      // toast handled by axios interceptor
    }
  }

  if (isLoading) {
    return (
      <div className="py-4 text-center text-gray-500">
        Cargando direcciones...
      </div>
    )
  }

  const list = direcciones ?? []

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">
          Mis Direcciones
        </h2>
        <button
          onClick={handleAdd}
          className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
        >
          Agregar dirección
        </button>
      </div>

      {list.length === 0 ? (
        <p className="text-sm text-gray-500">
          No tenés direcciones guardadas. Agregá una para poder hacer pedidos.
        </p>
      ) : (
        <ul className="divide-y divide-gray-200">
          {list.map((dir) => {
            const parts = [
              dir.calle,
              dir.numero,
              dir.piso ? `Piso ${dir.piso}` : null,
              dir.departamento ? `Depto ${dir.departamento}` : null,
              dir.ciudad,
              `CP ${dir.codigo_postal}`,
            ].filter(Boolean)

            return (
              <li
                key={dir.id}
                className="flex items-start justify-between gap-4 py-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {dir.alias && (
                      <span className="text-sm font-semibold text-gray-900">
                        {dir.alias}
                      </span>
                    )}
                    {dir.es_predeterminada && (
                      <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                        Predeterminada
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-gray-600">
                    {parts.join(', ')}
                  </p>
                  {dir.referencia && (
                    <p className="mt-0.5 text-xs text-gray-400">
                      Ref: {dir.referencia}
                    </p>
                  )}
                </div>

                <div className="flex flex-shrink-0 items-center gap-2">
                  {!dir.es_predeterminada && (
                    <button
                      onClick={() => handleSetDefault(dir.id)}
                      disabled={setDefaultMutation.isPending}
                      className="text-xs font-medium text-indigo-600 hover:text-indigo-500 disabled:opacity-50"
                    >
                      Hacer predeterminada
                    </button>
                  )}
                  <button
                    onClick={() => handleEdit(dir)}
                    className="text-xs font-medium text-gray-600 hover:text-gray-500"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(dir.id)}
                    onBlur={() => setDeleteConfirmId(null)}
                    disabled={deleteMutation.isPending}
                    className="text-xs font-medium text-red-600 hover:text-red-500 disabled:opacity-50"
                  >
                    {deleteConfirmId === dir.id ? '¿Confirmar?' : 'Eliminar'}
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {/* Form Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingDireccion ? 'Editar Dirección' : 'Nueva Dirección'}
              </h3>
              <button
                onClick={handleCloseForm}
                className="rounded-md p-1 text-gray-400 hover:text-gray-600"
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
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <DireccionForm
              key={editingDireccion?.id ?? 'new'}
              direccion={editingDireccion}
              onClose={handleCloseForm}
            />
          </div>
        </div>
      )}
    </div>
  )
}
