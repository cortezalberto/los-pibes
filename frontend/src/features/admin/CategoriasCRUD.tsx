import { useActionState, useCallback, useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import type { Categoria } from '@/types'
import {
  useCategoriasTree,
  useCreateCategoria,
  useUpdateCategoria,
  useDeleteCategoria,
} from '@/hooks/useCategorias'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Flatten a tree of Categorias into a flat list with depth info for display */
function flattenTree(
  nodes: Categoria[],
  depth = 0
): Array<Categoria & { depth: number }> {
  const result: Array<Categoria & { depth: number }> = []
  for (const node of nodes) {
    result.push({ ...node, depth })
    if (node.children && node.children.length > 0) {
      result.push(...flattenTree(node.children, depth + 1))
    }
  }
  return result
}

/** Find a category name by id in a flat list */
function findNombreById(flat: Categoria[], id: number | null): string {
  if (id === null) return '—'
  const found = flat.find((c) => c.id === id)
  return found ? found.nombre : '—'
}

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

export function CategoriasCRUD() {
  const { data: tree = [], isLoading } = useCategoriasTree()
  const createMutation = useCreateCategoria()
  const updateMutation = useUpdateCategoria()
  const deleteMutation = useDeleteCategoria()

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Categoria | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Categoria | null>(null)
  const formRef = useRef<HTMLFormElement>(null)

  const flat = flattenTree(tree)

  // -----------------------------------------------------------------------
  // Form action (useActionState)
  // -----------------------------------------------------------------------
  const submitAction = useCallback(
    async (_prev: FormState, formData: FormData): Promise<FormState> => {
      const nombre = (formData.get('nombre') as string).trim()
      const descripcion = (formData.get('descripcion') as string).trim() || null
      const padreRaw = formData.get('padre_id') as string
      const padre_id = padreRaw ? Number(padreRaw) : null

      if (!nombre) {
        return { errors: { nombre: 'El nombre es requerido' }, isSuccess: false }
      }

      try {
        if (editing) {
          await updateMutation.mutateAsync({
            id: editing.id,
            nombre,
            descripcion,
            padre_id,
          })
          toast.success('Categoría actualizada')
        } else {
          await createMutation.mutateAsync({ nombre, descripcion, padre_id })
          toast.success('Categoría creada')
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
      toast.success('Categoría eliminada')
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

  const openEdit = (cat: Categoria) => {
    setEditing(cat)
    setModalOpen(true)
  }

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-500">Cargando categorías...</p>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Categorías</h2>
        <button
          onClick={openCreate}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
        >
          Nueva Categoría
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
                Padre
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {flat.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                  No hay categorías registradas.
                </td>
              </tr>
            ) : (
              flat.map((cat) => (
                <tr key={cat.id} className="hover:bg-gray-50">
                  <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                    <span style={{ paddingLeft: `${cat.depth * 1.5}rem` }}>
                      {cat.depth > 0 && '└ '}
                      {cat.nombre}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                    {findNombreById(flat, cat.padre_id)}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                    <button
                      onClick={() => openEdit(cat)}
                      className="mr-3 font-medium text-indigo-600 hover:text-indigo-500"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => setDeleteTarget(cat)}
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
              {editing ? 'Editar Categoría' : 'Nueva Categoría'}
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

              <div>
                <label
                  htmlFor="padre_id"
                  className="block text-sm font-medium text-gray-700"
                >
                  Categoría Padre
                </label>
                <select
                  id="padre_id"
                  name="padre_id"
                  defaultValue={editing?.padre_id?.toString() ?? ''}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                >
                  <option value="">Sin padre (raíz)</option>
                  {flat
                    .filter((c) => c.id !== editing?.id)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {'  '.repeat(c.depth)}
                        {c.nombre}
                      </option>
                    ))}
                </select>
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
              ¿Estás seguro de eliminar la categoría{' '}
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
