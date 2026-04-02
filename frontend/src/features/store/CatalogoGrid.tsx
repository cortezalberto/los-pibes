import type { Producto } from '@/types'
import { useCartStore, selectAddItem } from '@/shared/stores/cartStore'

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface CatalogoGridProps {
  productos: Producto[]
  isLoading: boolean
  onSelectProducto: (producto: Producto) => void
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function CatalogoGrid({
  productos,
  isLoading,
  onSelectProducto,
}: CatalogoGridProps) {
  const addItem = useCartStore(selectAddItem)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-500">Cargando productos...</p>
      </div>
    )
  }

  if (productos.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-500">No se encontraron productos.</p>
      </div>
    )
  }

  const handleAddToCart = (e: React.MouseEvent, producto: Producto) => {
    e.stopPropagation()
    addItem({
      producto_id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio_base,
      imagen: producto.imagen,
      cantidad: 1,
      exclusiones: [],
    })
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {productos.map((producto) => (
        <div
          key={producto.id}
          onClick={() => onSelectProducto(producto)}
          className="group cursor-pointer overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
        >
          {/* Image placeholder */}
          {producto.imagen ? (
            <img
              src={producto.imagen}
              alt={producto.nombre}
              className="h-48 w-full object-cover"
            />
          ) : (
            <div className="flex h-48 w-full items-center justify-center bg-gray-100">
              <svg
                className="h-12 w-12 text-gray-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
          )}

          <div className="p-4">
            <h3 className="text-sm font-semibold text-gray-900 group-hover:text-indigo-600">
              {producto.nombre}
            </h3>

            <div className="mt-2 flex items-center justify-between">
              <span className="text-lg font-bold text-gray-900">
                ${producto.precio_base.toFixed(2)}
              </span>
              {producto.stock_cantidad > 0 ? (
                <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                  En stock
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
                  Agotado
                </span>
              )}
            </div>

            <button
              onClick={(e) => handleAddToCart(e, producto)}
              disabled={producto.stock_cantidad === 0}
              className="mt-3 w-full rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500"
            >
              {producto.stock_cantidad === 0
                ? 'Sin stock'
                : 'Agregar al carrito'}
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
