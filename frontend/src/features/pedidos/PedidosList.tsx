import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { usePedidos } from '@/hooks/usePedidos'
import { Pagination } from '@/shared/components/Pagination'
import type { PedidoListItem } from '@/types'

// ---------------------------------------------------------------------------
// Estado badge
// ---------------------------------------------------------------------------

const ESTADO_COLORS: Record<string, string> = {
  PENDIENTE: 'bg-yellow-100 text-yellow-800',
  CONFIRMADO: 'bg-blue-100 text-blue-800',
  EN_PREPARACION: 'bg-indigo-100 text-indigo-800',
  LISTO: 'bg-purple-100 text-purple-800',
  EN_CAMINO: 'bg-purple-200 text-purple-900',
  ENTREGADO: 'bg-green-100 text-green-800',
  CANCELADO: 'bg-red-100 text-red-800',
}

function EstadoBadge({ codigo }: { codigo: string }) {
  const classes = ESTADO_COLORS[codigo] ?? 'bg-gray-100 text-gray-800'
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${classes}`}
    >
      {codigo.replace(/_/g, ' ')}
    </span>
  )
}

// ---------------------------------------------------------------------------
// Filter options
// ---------------------------------------------------------------------------

const FILTER_STATES = [
  { value: '', label: 'Todos' },
  { value: 'PENDIENTE', label: 'Pendiente' },
  { value: 'CONFIRMADO', label: 'Confirmado' },
  { value: 'EN_PREPARACION', label: 'En preparacion' },
  { value: 'LISTO', label: 'Listo' },
  { value: 'EN_CAMINO', label: 'En camino' },
  { value: 'ENTREGADO', label: 'Entregado' },
  { value: 'CANCELADO', label: 'Cancelado' },
] as const

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// ---------------------------------------------------------------------------
// PedidosList
// ---------------------------------------------------------------------------

export function PedidosList() {
  const [page, setPage] = useState(1)
  const [estadoFilter, setEstadoFilter] = useState('')
  const navigate = useNavigate()

  const SIZE = 10
  const { data, isLoading, isError } = usePedidos(page, SIZE)

  // Client-side filter (backend user endpoint doesn't support estado param)
  const filteredItems = useMemo(() => {
    const items = data?.items ?? []
    if (!estadoFilter) return items
    return items.filter(
      (p: PedidoListItem) => p.estado_codigo === estadoFilter
    )
  }, [data?.items, estadoFilter])

  // ---------------------------------------------------------------------------
  // Loading / Error states
  // ---------------------------------------------------------------------------

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-500">Cargando pedidos...</p>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-8 text-center">
        <p className="text-red-600">Error al cargar los pedidos.</p>
      </div>
    )
  }

  return (
    <div>
      {/* Header + Filter */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-semibold text-gray-900">
          Pedidos ({data?.total ?? 0})
        </h2>
        <div className="flex items-center gap-2">
          <label
            htmlFor="estado-filter"
            className="text-sm font-medium text-gray-700"
          >
            Estado:
          </label>
          <select
            id="estado-filter"
            value={estadoFilter}
            onChange={(e) => {
              setEstadoFilter(e.target.value)
              setPage(1)
            }}
            className="rounded-md border border-gray-300 px-3 py-1.5 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          >
            {FILTER_STATES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-gray-200 shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                #ID
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Estado
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                Total
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Fecha
              </th>
              <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                Items
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {filteredItems.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-gray-500"
                >
                  No hay pedidos
                  {estadoFilter ? ` con estado ${estadoFilter.replace(/_/g, ' ')}` : ''}.
                </td>
              </tr>
            ) : (
              filteredItems.map((order: PedidoListItem) => (
                <tr
                  key={order.id}
                  onClick={() => navigate(`/mis-pedidos/${order.id}`)}
                  className="cursor-pointer hover:bg-gray-50"
                >
                  <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-gray-900">
                    #{order.id}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm">
                    <EstadoBadge codigo={order.estado_codigo} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-medium text-gray-900">
                    ${order.total.toFixed(2)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-500">
                    {formatDate(order.creado_en)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-center text-sm text-gray-500">
                    {order.item_count}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <Pagination
        page={page}
        pages={data?.pages ?? 1}
        onPageChange={setPage}
      />
    </div>
  )
}
