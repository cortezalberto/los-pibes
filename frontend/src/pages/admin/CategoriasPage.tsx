import { CategoriasCRUD } from '@/features/admin/CategoriasCRUD'

export default function CategoriasPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-3xl font-bold text-gray-900">
        Gestión de Categorías
      </h1>
      <CategoriasCRUD />
    </div>
  )
}
