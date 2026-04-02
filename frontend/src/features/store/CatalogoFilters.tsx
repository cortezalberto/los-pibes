import { useEffect, useRef, useState } from 'react'
import { useCategoriasTree } from '@/hooks/useCategorias'
import type { Categoria } from '@/types'

// ---------------------------------------------------------------------------
// Flatten helper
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
// Props
// ---------------------------------------------------------------------------

interface CatalogoFiltersProps {
  categoriaId: number | undefined
  nombre: string
  excluirAlergenos: boolean
  onCategoriaChange: (id: number | undefined) => void
  onNombreChange: (nombre: string) => void
  onExcluirAlergenosChange: (excluir: boolean) => void
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function CatalogoFilters({
  categoriaId,
  nombre,
  excluirAlergenos,
  onCategoriaChange,
  onNombreChange,
  onExcluirAlergenosChange,
}: CatalogoFiltersProps) {
  const { data: tree = [] } = useCategoriasTree()
  const flat = flattenTree(tree)

  // Debounced search
  const [searchText, setSearchText] = useState(nombre)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      onNombreChange(searchText)
    }, 300)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [searchText, onNombreChange])

  return (
    <div className="flex flex-wrap items-end gap-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      {/* Search */}
      <div className="flex-1 min-w-48">
        <label
          htmlFor="search"
          className="block text-sm font-medium text-gray-700"
        >
          Buscar
        </label>
        <input
          id="search"
          type="text"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Nombre del producto..."
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
        />
      </div>

      {/* Category */}
      <div className="min-w-48">
        <label
          htmlFor="categoria"
          className="block text-sm font-medium text-gray-700"
        >
          Categoria
        </label>
        <select
          id="categoria"
          value={categoriaId ?? ''}
          onChange={(e) =>
            onCategoriaChange(e.target.value ? Number(e.target.value) : undefined)
          }
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
        >
          <option value="">Todas las categorias</option>
          {flat.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {'  '.repeat(cat.depth)}
              {cat.nombre}
            </option>
          ))}
        </select>
      </div>

      {/* Excluir alergenos */}
      <div className="flex items-center gap-2 pb-1">
        <input
          id="excluir_alergenos"
          type="checkbox"
          checked={excluirAlergenos}
          onChange={(e) => onExcluirAlergenosChange(e.target.checked)}
          className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
        />
        <label
          htmlFor="excluir_alergenos"
          className="text-sm font-medium text-gray-700"
        >
          Excluir alergenos
        </label>
      </div>
    </div>
  )
}
