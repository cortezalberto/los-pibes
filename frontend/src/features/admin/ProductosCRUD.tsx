import { useActionState, useCallback, useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import type { Categoria, Ingrediente, Producto } from '@/types'
import {
  useProductos,
  useCreateProducto,
  useUpdateProducto,
  useDeleteProducto,
} from '@/hooks/useProductos'
import { useCategoriasTree } from '@/hooks/useCategorias'
import { useIngredientes } from '@/hooks/useIngredientes'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Form state
// ---------------------------------------------------------------------------

interface FormState {
  errors?: Partial<Record<'nombre' | 'precio_base' | 'general', string>>
  isSuccess?: boolean
}

const initialFormState: FormState = { isSuccess: false }

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ProductosCRUD() {
  const { data: productosData, isLoading } = useProductos({ size: 100 })
  const { data: tree = [] } = useCategoriasTree()
  const { data: allIngredientes = [] } = useIngredientes()
  const createMutation = useCreateProducto()
  const updateMutation = useUpdateProducto()
  const deleteMutation = useDeleteProducto()

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Producto | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Producto | null>(null)
  const formRef = useRef<HTMLFormElement>(null)

  // Selections for multi-selects (managed in state since useActionState is for form submission)
  const [selectedCategorias, setSelectedCategorias] = useState<number[]>([])
  const [selectedIngredientes, setSelectedIngredientes] = useState<
    Array<{ ingrediente_id: number; es_removible: boolean }>
  >([])

  const flat = flattenTree(tree)
  const productos = productosData?.items ?? []

  // Sync editing state to selections
  useEffect(() => {
    if (editing) {
      setSelectedCategorias(editing.categorias.map((c) => c.id))
      setSelectedIngredientes(
        editing.ingredientes.map((i) => ({
          ingrediente_id: i.id,
          es_removible: i.es_removible,
        }))
      )
    } else {
      setSelectedCategorias([])
      setSelectedIngredientes([])
    }
  }, [editing])

  // -----------------------------------------------------------------------
  // Toggles
  // -----------------------------------------------------------------------
  const toggleCategoria = (id: number) => {
    setSelectedCategorias((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    )
  }

  const toggleIngrediente = (ing: Ingrediente) => {
    setSelectedIngredientes((prev) => {
      const existing = prev.find((s) => s.ingrediente_id === ing.id)
      if (existing) {
        return prev.filter((s) => s.ingrediente_id !== ing.id)
      }
      return [...prev, { ingrediente_id: ing.id, es_removible: false }]
    })
  }

  const toggleRemovible = (ingredienteId: number) => {
    setSelectedIngredientes((prev) =>
      prev.map((s) =>
        s.ingrediente_id === ingredienteId
          ? { ...s, es_removible: !s.es_removible }
          : s
      )
    )
  }

  // -----------------------------------------------------------------------
  // Form action (useActionState)
  // -----------------------------------------------------------------------
  const submitAction = useCallback(
    async (_prev: FormState, formData: FormData): Promise<FormState> => {
      const nombre = (formData.get('nombre') as string).trim()
      const descripcion = (formData.get('descripcion') as string).trim() || null
      const imagen = (formData.get('imagen') as string).trim() || null
      const precioStr = (formData.get('precio_base') as string).trim()
      const stockStr = (formData.get('stock_cantidad') as string).trim()

      if (!nombre) {
        return { errors: { nombre: 'El nombre es requerido' }, isSuccess: false }
      }

      const precio_base = Number(precioStr)
      if (isNaN(precio_base) || precio_base <= 0) {
        return {
          errors: { precio_base: 'El precio debe ser mayor a 0' },
          isSuccess: false,
        }
      }

      const stock_cantidad = Number(stockStr) || 0

      try {
        if (editing) {
          await updateMutation.mutateAsync({
            id: editing.id,
            nombre,
            descripcion,
            imagen,
            precio_base,
            stock_cantidad,
            categoria_ids: selectedCategorias,
            ingredientes: selectedIngredientes,
          })
          toast.success('Producto actualizado')
        } else {
          await createMutation.mutateAsync({
            nombre,
            descripcion,
            imagen,
            precio_base,
            stock_cantidad,
            categoria_ids: selectedCategorias,
            ingredientes: selectedIngredientes,
          })
          toast.success('Producto creado')
        }
        return { isSuccess: true }
      } catch (error: unknown) {
        const apiError = error as { response?: { data?: { detail?: string } } }
        const message = apiError.response?.data?.detail ?? 'Error al guardar'
        return { errors: { general: message }, isSuccess: false }
      }
    },
    [editing, createMutation, updateMutation, selectedCategorias, selectedIngredientes]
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
      toast.success('Producto eliminado')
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

  const openEdit = (prod: Producto) => {
    setEditing(prod)
    setModalOpen(true)
  }

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-500">Cargando productos...</p>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Productos</h2>
        <button
          onClick={openCreate}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
        >
          Nuevo Producto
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
                Precio
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Stock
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
            {productos.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  No hay productos registrados.
                </td>
              </tr>
            ) : (
              productos.map((prod) => (
                <tr key={prod.id} className="hover:bg-gray-50">
                  <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                    {prod.nombre}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                    ${prod.precio_base.toFixed(2)}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                    {prod.stock_cantidad}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm">
                    {prod.disponible ? (
                      <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                        Disponible
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
                        No disponible
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                    <button
                      onClick={() => openEdit(prod)}
                      className="mr-3 font-medium text-indigo-600 hover:text-indigo-500"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => setDeleteTarget(prod)}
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
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl">
            <h3 className="mb-4 text-lg font-semibold text-gray-900">
              {editing ? 'Editar Producto' : 'Nuevo Producto'}
            </h3>

            <form ref={formRef} action={formAction} className="space-y-4">
              {formState.errors?.general && (
                <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">
                  {formState.errors.general}
                </div>
              )}

              {/* Nombre */}
              <div>
                <label htmlFor="nombre" className="block text-sm font-medium text-gray-700">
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
                  <span className="text-sm text-red-600">{formState.errors.nombre}</span>
                )}
              </div>

              {/* Descripcion */}
              <div>
                <label htmlFor="descripcion" className="block text-sm font-medium text-gray-700">
                  Descripcion
                </label>
                <textarea
                  id="descripcion"
                  name="descripcion"
                  rows={3}
                  defaultValue={editing?.descripcion ?? ''}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                />
              </div>

              {/* Imagen URL */}
              <div>
                <label htmlFor="imagen" className="block text-sm font-medium text-gray-700">
                  Imagen URL
                </label>
                <input
                  id="imagen"
                  name="imagen"
                  type="url"
                  defaultValue={editing?.imagen ?? ''}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                />
              </div>

              {/* Precio + Stock */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="precio_base" className="block text-sm font-medium text-gray-700">
                    Precio
                  </label>
                  <input
                    id="precio_base"
                    name="precio_base"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    defaultValue={editing?.precio_base ?? ''}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  />
                  {formState.errors?.precio_base && (
                    <span className="text-sm text-red-600">{formState.errors.precio_base}</span>
                  )}
                </div>
                <div>
                  <label htmlFor="stock_cantidad" className="block text-sm font-medium text-gray-700">
                    Stock
                  </label>
                  <input
                    id="stock_cantidad"
                    name="stock_cantidad"
                    type="number"
                    min="0"
                    defaultValue={editing?.stock_cantidad ?? 0}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  />
                </div>
              </div>

              {/* Categorias multi-select */}
              <div>
                <label className="block text-sm font-medium text-gray-700">Categorias</label>
                <div className="mt-2 max-h-40 space-y-1 overflow-y-auto rounded-md border border-gray-200 p-2">
                  {flat.length === 0 ? (
                    <p className="text-sm text-gray-400">No hay categorias</p>
                  ) : (
                    flat.map((cat) => (
                      <label
                        key={cat.id}
                        className="flex items-center gap-2 text-sm"
                        style={{ paddingLeft: `${cat.depth * 1}rem` }}
                      >
                        <input
                          type="checkbox"
                          checked={selectedCategorias.includes(cat.id)}
                          onChange={() => toggleCategoria(cat.id)}
                          className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <span className="text-gray-700">{cat.nombre}</span>
                      </label>
                    ))
                  )}
                </div>
              </div>

              {/* Ingredientes multi-select */}
              <div>
                <label className="block text-sm font-medium text-gray-700">Ingredientes</label>
                <div className="mt-2 max-h-48 space-y-1 overflow-y-auto rounded-md border border-gray-200 p-2">
                  {allIngredientes.length === 0 ? (
                    <p className="text-sm text-gray-400">No hay ingredientes</p>
                  ) : (
                    allIngredientes.map((ing) => {
                      const selected = selectedIngredientes.find(
                        (s) => s.ingrediente_id === ing.id
                      )
                      return (
                        <div key={ing.id} className="flex items-center gap-3 text-sm">
                          <input
                            type="checkbox"
                            checked={!!selected}
                            onChange={() => toggleIngrediente(ing)}
                            className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          <span className="flex-1 text-gray-700">
                            {ing.nombre}
                            {ing.es_alergeno && (
                              <span className="ml-1 inline-flex items-center rounded-full bg-red-100 px-1.5 py-0.5 text-xs font-medium text-red-700">
                                Alergeno
                              </span>
                            )}
                          </span>
                          {selected && (
                            <label className="flex items-center gap-1 text-xs text-gray-500">
                              <input
                                type="checkbox"
                                checked={selected.es_removible}
                                onChange={() => toggleRemovible(ing.id)}
                                className="h-3 w-3 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                              />
                              Removible
                            </label>
                          )}
                        </div>
                      )
                    })
                  )}
                </div>
              </div>

              {/* Actions */}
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
              Confirmar eliminacion
            </h3>
            <p className="mb-6 text-sm text-gray-600">
              Estas seguro de eliminar el producto{' '}
              <span className="font-semibold">{deleteTarget.nombre}</span>? Esta
              accion no se puede deshacer.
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
