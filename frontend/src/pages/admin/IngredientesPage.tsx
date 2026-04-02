import { IngredientesCRUD } from '@/features/admin/IngredientesCRUD'

export default function IngredientesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-3xl font-bold text-gray-900">
        Gestión de Ingredientes
      </h1>
      <IngredientesCRUD />
    </div>
  )
}
