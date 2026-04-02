import { useActionState, useCallback, useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import type { Ingrediente } from '@/types'
import {
  useIngredientes,
  useCreateIngrediente,
  useUpdateIngrediente,
  useDeleteIngrediente,
} from '@/hooks/useIngredientes'

// ---------------------------------------------------------------------------
// Form state
// ---------------------------------------------------------------------------

interface FormState {
  errors?: Partial<Record<'nombre' | 'general', string>>
  isSuccess?: boolean
}

const initialFormState: FormState = { isSuccess: false }

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function IngredientesCRUD() {
  const { data: ingredientes = [], isLoading } = useIngredientes()
  const createMutation = useCreateIngrediente()
  const updateMutation = useUpdateIngrediente()
  const deleteMutation = useDeleteIngrediente()

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Ingrediente | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Ingrediente | null>(null)
  const formRef = useRef<HTMLFormElement>(null)

  // -----------------------------------------------------------------------
  // Form action (useActionState)
  // -----------------------------------------------------------------------
  const submitAction = useCallback(
    async (_prev: FormState, formData: FormData): Promise<FormState> => {
      const nombre = (formData.get('nombre') as string).trim()
      const descripcion =
        (formData.get('descripcion') as string).trim() || null
      const es_alergeno = formData.get('es_alergeno') === 'on'

      if (!nombre) {
        return {
          errors: { nombre: 'El nombre es requerido' },
          isSuccess: false,
        }
      }

      try {
        if (editing) {
          await updateMutation.mutateAsync({
            id: editing.id,
            nombre,
            descripcion,
            es_alergeno,
          })
          toast.success('Ingrediente actualizado')
        } else {
          await createMutation.mutateAsync({ nombre, descripcion, es_alergeno })
          toast.success('Ingrediente creado')
        }
        return { isSuccess: true }
      } catch (error: unknown) {
        const apiError = error as { response?: { data?: { detail?: string } } }
        const message = apiError.response?.data?.detail ?? 'Error al guardar'
        return { errors: { general: message }, isSuccess: false }
      }
    },
    [editing, createMutation, updateMutation]
  )

  const [formState, formAction, isPending] = useActionState(
    submitAction,
    initialFormState
  )

  // Close modal on success
  useEffect(() => {
    if (formState.isSuccess) {
      setModalOpen(false)
      setEditing(null)
    }
  }, [formState.isSuccess])

  // -----------------------------------------------------------------------
  // Delete handler
  // -----------------------------------------------------------------------
  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteMutation.mutateAsync(deleteTarget.id)
      toast.success('Ingrediente eliminado')
    } catch {
      // toast already shown by axios interceptor
    } finally {
      setDeleteTarget(null)
    }
  }

  // -----------------------------------------------------------------------
  // Open modal helpers
  // -----------------------------------------------------------------------
  const openCreate = () => {
    setEditing(null)
    setModalOpen(true)
  }

  const openEdit = (ing: Ingrediente) => {
    setEditing(ing)
    setModalOpen(true)
  }

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-500">Cargando ingredientes...</p>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Ingredientes</h2>
        <button
          onClick={openCreate}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
        >
          Nuevo Ingrediente
        </button>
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
                Descripción
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Alérgeno
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {ingredientes.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                  No hay ingredientes registrados.
                </td>
              </tr>
            ) : (
              ingredientes.map((ing) => (
                <tr key={ing.id} className="hover:bg-gray-50">
                  <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                    {ing.nombre}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {ing.descripcion ?? '—'}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm">
                    {ing.es_alergeno ? (
                      <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
                        Alérgeno
                      </span>
                    ) : (
                      <span className="text-gray-400">No</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                    <button
                      onClick={() => openEdit(ing)}
                      className="mr-3 font-medium text-indigo-600 hover:text-indigo-500"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => setDeleteTarget(ing)}
                      className="font-medium text-red-600 hover:text-red-500"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
            <h3 className="mb-4 text-lg font-semibold text-gray-900">
              {editing ? 'Editar Ingrediente' : 'Nuevo Ingrediente'}
            </h3>

            <form ref={formRef} action={formAction} className="space-y-4">
              {formState.errors?.general && (
                <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">
                  {formState.errors.general}
                </div>
              )}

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
                  defaultValue={editing?.nombre ?? ''}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                />
                {formState.errors?.nombre && (
                  <span className="text-sm text-red-600">
                    {formState.errors.nombre}
                  </span>
                )}
              </div>

              <div>
                <label
                  htmlFor="descripcion"
                  className="block text-sm font-medium text-gray-700"
                >
                  Descripción
                </label>
                <textarea
                  id="descripcion"
                  name="descripcion"
                  rows={3}
                  defaultValue={editing?.descripcion ?? ''}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="es_alergeno"
                  name="es_alergeno"
                  type="checkbox"
                  defaultChecked={editing?.es_alergeno ?? false}
                  className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                <label
                  htmlFor="es_alergeno"
                  className="text-sm font-medium text-gray-700"
                >
                  Es alérgeno
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setModalOpen(false)
                    setEditing(null)
                  }}
                  className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50"
                >
                  {isPending ? 'Guardando...' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl">
            <h3 className="mb-2 text-lg font-semibold text-gray-900">
              Confirmar eliminación
            </h3>
            <p className="mb-6 text-sm text-gray-600">
              ¿Estás seguro de eliminar el ingrediente{' '}
              <span className="font-semibold">{deleteTarget.nombre}</span>? Esta
              acción no se puede deshacer.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500 disabled:opacity-50"
              >
                {deleteMutation.isPending ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
