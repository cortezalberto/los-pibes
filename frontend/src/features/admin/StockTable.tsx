import { useState } from 'react'
import toast from 'react-hot-toast'
import { useProductos, useAdjustStock } from '@/hooks/useProductos'

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function StockTable() {
  const { data: productosData, isLoading } = useProductos({ size: 100 })
  const adjustMutation = useAdjustStock()

  const productos = productosData?.items ?? []

  // Local editable stock values
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editingValue, setEditingValue] = useState('')

  const handleStartEdit = (id: number, currentStock: number) => {
    setEditingId(id)
    setEditingValue(String(currentStock))
  }

  const handleSave = async (id: number) => {
    const newStock = Number(editingValue)
    if (isNaN(newStock) || newStock < 0) {
      toast.error('El stock debe ser un numero mayor o igual a 0')
      return
    }
    try {
      await adjustMutation.mutateAsync({ id, stock_cantidad: newStock })
      toast.success('Stock actualizado')
    } catch {
      // toast already shown by axios interceptor
    }
    setEditingId(null)
  }

  const handleAdjust = async (id: number, currentStock: number, delta: number) => {
    const newStock = Math.max(0, currentStock + delta)
    try {
      await adjustMutation.mutateAsync({ id, stock_cantidad: newStock })
      toast.success('Stock actualizado')
    } catch {
      // toast already shown by axios interceptor
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-500">Cargando stock...</p>
      </div>
    )
  }

  return (
    <div>
      <h2 className="mb-6 text-xl font-semibold text-gray-900">
        Gestion de Stock
      </h2>

      <div className="overflow-hidden rounded-lg border border-gray-200 shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Producto
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Stock Actual
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Ajustar
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {productos.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                  No hay productos registrados.
                </td>
              </tr>
            ) : (
              productos.map((prod) => (
                <tr key={prod.id} className="hover:bg-gray-50">
                  <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                    {prod.nombre}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm">
                    {editingId === prod.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          value={editingValue}
                          onChange={(e) => setEditingValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') void handleSave(prod.id)
                            if (e.key === 'Escape') setEditingId(null)
                          }}
                          className="w-20 rounded-md border border-gray-300 px-2 py-1 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                          autoFocus
                        />
                        <button
                          onClick={() => void handleSave(prod.id)}
                          disabled={adjustMutation.isPending}
                          className="text-sm font-medium text-green-600 hover:text-green-500"
                        >
                          Guardar
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="text-sm font-medium text-gray-500 hover:text-gray-400"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleStartEdit(prod.id, prod.stock_cantidad)}
                        className="font-medium text-gray-700 hover:text-indigo-600"
                        title="Click para editar"
                      >
                        {prod.stock_cantidad}
                      </button>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => void handleAdjust(prod.id, prod.stock_cantidad, -1)}
                        disabled={adjustMutation.isPending || prod.stock_cantidad === 0}
                        className="rounded-md border border-gray-300 px-2 py-1 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        -
                      </button>
                      <button
                        onClick={() => void handleAdjust(prod.id, prod.stock_cantidad, 1)}
                        disabled={adjustMutation.isPending}
                        className="rounded-md border border-gray-300 px-2 py-1 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                      >
                        +
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
