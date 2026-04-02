import { useState } from 'react'
import type { Producto } from '@/types'
import { useCartStore, selectAddItem } from '@/shared/stores/cartStore'

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface ProductoDetailProps {
  producto: Producto
  onClose: () => void
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ProductoDetail({ producto, onClose }: ProductoDetailProps) {
  const addItem = useCartStore(selectAddItem)
  const [cantidad, setCantidad] = useState(1)
  const [exclusiones, setExclusiones] = useState<number[]>([])

  const handleToggleExclusion = (ingredienteId: number) => {
    setExclusiones((prev) =>
      prev.includes(ingredienteId)
        ? prev.filter((id) => id !== ingredienteId)
        : [...prev, ingredienteId]
    )
  }

  const handleAddToCart = () => {
    addItem({
      producto_id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio_base,
      imagen: producto.imagen,
      cantidad,
      exclusiones,
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg bg-white p-6 shadow-xl">
        {/* Close button */}
        <div className="mb-4 flex items-start justify-between">
          <h2 className="text-xl font-bold text-gray-900">{producto.nombre}</h2>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-gray-400 hover:text-gray-600"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Image */}
        {producto.imagen ? (
          <img
            src={producto.imagen}
            alt={producto.nombre}
            className="mb-4 h-64 w-full rounded-md object-cover"
          />
        ) : (
          <div className="mb-4 flex h-64 w-full items-center justify-center rounded-md bg-gray-100">
            <svg className="h-16 w-16 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
        )}

        {/* Description */}
        {producto.descripcion && (
          <p className="mb-4 text-sm text-gray-600">{producto.descripcion}</p>
        )}

        {/* Price */}
        <div className="mb-4">
          <span className="text-2xl font-bold text-gray-900">
            ${producto.precio_base.toFixed(2)}
          </span>
        </div>

        {/* Categories */}
        {producto.categorias.length > 0 && (
          <div className="mb-4">
            <h3 className="mb-2 text-sm font-semibold text-gray-700">Categorias</h3>
            <div className="flex flex-wrap gap-2">
              {producto.categorias.map((cat) => (
                <span
                  key={cat.id}
                  className="inline-flex items-center rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-800"
                >
                  {cat.nombre}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Ingredients */}
        {producto.ingredientes.length > 0 && (
          <div className="mb-4">
            <h3 className="mb-2 text-sm font-semibold text-gray-700">Ingredientes</h3>
            <ul className="space-y-2">
              {producto.ingredientes.map((ing) => (
                <li
                  key={ing.id}
                  className="flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-2">
                    {ing.es_removible && (
                      <input
                        type="checkbox"
                        checked={!exclusiones.includes(ing.id)}
                        onChange={() => handleToggleExclusion(ing.id)}
                        className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                    )}
                    <span className={exclusiones.includes(ing.id) ? 'text-gray-400 line-through' : 'text-gray-700'}>
                      {ing.nombre}
                    </span>
                  </div>
                  <div className="flex gap-1.5">
                    {ing.es_alergeno && (
                      <span className="inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">
                        Alergeno
                      </span>
                    )}
                    {ing.es_removible && (
                      <span className="inline-flex items-center rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">
                        Removible
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Quantity + Add to cart */}
        <div className="flex items-center gap-4 border-t border-gray-200 pt-4">
          <div className="flex items-center gap-2">
            <label htmlFor="cantidad" className="text-sm font-medium text-gray-700">
              Cantidad
            </label>
            <select
              id="cantidad"
              value={cantidad}
              onChange={(e) => setCantidad(Number(e.target.value))}
              className="rounded-md border border-gray-300 px-2 py-1 text-sm focus:border-indigo-500 focus:ring-indigo-500"
            >
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={handleAddToCart}
            disabled={producto.stock_cantidad === 0}
            className="flex-1 rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500"
          >
            {producto.stock_cantidad === 0
              ? 'Sin stock'
              : 'Agregar al carrito'}
          </button>
        </div>
      </div>
    </div>
  )
}
