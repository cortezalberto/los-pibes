import { useCallback, useState } from 'react'
import type { Producto } from '@/types'
import { useProductos } from '@/hooks/useProductos'
import { CatalogoFilters } from '@/features/store/CatalogoFilters'
import { CatalogoGrid } from '@/features/store/CatalogoGrid'
import { ProductoDetail } from '@/features/store/ProductoDetail'
import { Pagination } from '@/shared/components/Pagination'

export default function CatalogoPage() {
  // Filter state
  const [categoriaId, setCategoriaId] = useState<number | undefined>(undefined)
  const [nombre, setNombre] = useState('')
  const [excluirAlergenos, setExcluirAlergenos] = useState(false)
  const [page, setPage] = useState(1)

  // Modal state
  const [selectedProducto, setSelectedProducto] = useState<Producto | null>(null)

  const { data, isLoading } = useProductos({
    page,
    size: 12,
    categoria_id: categoriaId,
    nombre: nombre || undefined,
    excluir_alergenos: excluirAlergenos || undefined,
  })

  // Reset page when filters change
  const handleCategoriaChange = useCallback((id: number | undefined) => {
    setCategoriaId(id)
    setPage(1)
  }, [])

  const handleNombreChange = useCallback((value: string) => {
    setNombre(value)
    setPage(1)
  }, [])

  const handleExcluirAlergenosChange = useCallback((value: boolean) => {
    setExcluirAlergenos(value)
    setPage(1)
  }, [])

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-3xl font-bold text-gray-900">Catalogo</h1>

      <div className="mb-6">
        <CatalogoFilters
          categoriaId={categoriaId}
          nombre={nombre}
          excluirAlergenos={excluirAlergenos}
          onCategoriaChange={handleCategoriaChange}
          onNombreChange={handleNombreChange}
          onExcluirAlergenosChange={handleExcluirAlergenosChange}
        />
      </div>

      <CatalogoGrid
        productos={data?.items ?? []}
        isLoading={isLoading}
        onSelectProducto={setSelectedProducto}
      />

      {data && (
        <Pagination
          page={data.page}
          pages={data.pages}
          onPageChange={setPage}
        />
      )}

      {selectedProducto && (
        <ProductoDetail
          producto={selectedProducto}
          onClose={() => setSelectedProducto(null)}
        />
      )}
    </div>
  )
}
