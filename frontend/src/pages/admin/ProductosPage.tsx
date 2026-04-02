import { useState } from 'react'
import { ProductosCRUD } from '@/features/admin/ProductosCRUD'
import { StockTable } from '@/features/admin/StockTable'

type Tab = 'productos' | 'stock'

export default function ProductosPage() {
  const [activeTab, setActiveTab] = useState<Tab>('productos')

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-3xl font-bold text-gray-900">
        Gestion de Productos
      </h1>

      {/* Tabs */}
      <div className="mb-6 border-b border-gray-200">
        <nav className="-mb-px flex gap-6">
          <button
            onClick={() => setActiveTab('productos')}
            className={`border-b-2 px-1 pb-3 text-sm font-medium ${
              activeTab === 'productos'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
            }`}
          >
            Productos
          </button>
          <button
            onClick={() => setActiveTab('stock')}
            className={`border-b-2 px-1 pb-3 text-sm font-medium ${
              activeTab === 'stock'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
            }`}
          >
            Stock
          </button>
        </nav>
      </div>

      {/* Content */}
      {activeTab === 'productos' ? <ProductosCRUD /> : <StockTable />}
    </div>
  )
}
