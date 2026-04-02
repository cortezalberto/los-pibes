import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import {
  useAdminOrders,
  useAdvanceOrder,
  useCancelOrder,
} from '@/hooks/usePagos'
import type { AdminPedidoListItem } from '@/hooks/usePagos'

// ---------------------------------------------------------------------------
// FSM transitions — valid next states per current state
// ---------------------------------------------------------------------------

const NEXT_STATES: Record<string, string[]> = {
  PENDIENTE: ['CONFIRMADO'],
  CONFIRMADO: ['EN_PREPARACION'],
  EN_PREPARACION: ['LISTO'],
  LISTO: ['EN_CAMINO'],
  EN_CAMINO: ['ENTREGADO'],
}

// States that can be cancelled
const CANCELLABLE = new Set(['PENDIENTE', 'CONFIRMADO', 'EN_PREPARACION'])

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
// Filter states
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
// Component
// ---------------------------------------------------------------------------

export function GestionPedidos() {
  const [page, setPage] = useState(1)
  const [estadoFilter, setEstadoFilter] = useState('')
  const [advanceTarget, setAdvanceTarget] = useState<AdminPedidoListItem | null>(null)
  const [cancelTarget, setCancelTarget] = useState<AdminPedidoListItem | null>(null)
  const [comment, setComment] = useState('')

  const size = 20
  const { data, isLoading, isError } = useAdminOrders(
    page,
    size,
    estadoFilter || undefined
  )

  const advanceMutation = useAdvanceOrder()
  const cancelMutation = useCancelOrder()

  // Reset page when filter changes
  useEffect(() => {
    setPage(1)
  }, [estadoFilter])

  // -----------------------------------------------------------------------
  // Avanzar handler
  // -----------------------------------------------------------------------
  const handleAdvance = useCallback(async () => {
    if (!advanceTarget) return
    const nextStates = NEXT_STATES[advanceTarget.estado_codigo]
    if (!nextStates || nextStates.length === 0) return

    try {
      await advanceMutation.mutateAsync({
        pedidoId: advanceTarget.id,
        estadoDestino: nextStates[0],
        comentario: comment.trim() || undefined,
      })
      toast.success(
        `Pedido #${advanceTarget.id} avanzado a ${nextStates[0].replace(/_/g, ' ')}`
      )
    } catch {
      // toast from axios interceptor
    } finally {
      setAdvanceTarget(null)
      setComment('')
    }
  }, [advanceTarget, comment, advanceMutation])

  // -----------------------------------------------------------------------
  // Cancelar handler
  // -----------------------------------------------------------------------
  const handleCancel = useCallback(async () => {
    if (!cancelTarget) return

    try {
      await cancelMutation.mutateAsync({
        pedidoId: cancelTarget.id,
        comentario: comment.trim() || undefined,
      })
      toast.success(`Pedido #${cancelTarget.id} cancelado`)
    } catch {
      // toast from axios interceptor
    } finally {
      setCancelTarget(null)
      setComment('')
    }
  }, [cancelTarget, comment, cancelMutation])

  // -----------------------------------------------------------------------
  // Loading / Error
  // -----------------------------------------------------------------------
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

  const orders = data?.items ?? []
  const totalPages = data?.pages ?? 1

  return (
    <div>
      {/* Header + Filter */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-semibold text-gray-900">
          Pedidos ({data?.total ?? 0})
        </h2>
        <div className="flex items-center gap-2">
          <label htmlFor="estado-filter" className="text-sm font-medium text-gray-700">
            Estado:
          </label>
          <select
            id="estado-filter"
            value={estadoFilter}
            onChange={(e) => setEstadoFilter(e.target.value)}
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
                ID
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Usuario
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Estado
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Pago
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                Total
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Fecha
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Items
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {orders.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-8 text-center text-gray-500"
                >
                  No hay pedidos
                  {estadoFilter ? ` con estado ${estadoFilter}` : ''}.
                </td>
              </tr>
            ) : (
              orders.map((order) => {
                const nextStates = NEXT_STATES[order.estado_codigo]
                const canAdvance = nextStates && nextStates.length > 0
                const canCancel = CANCELLABLE.has(order.estado_codigo)

                return (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-gray-900">
                      #{order.id}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-500">
                      ID: {order.usuario_id}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm">
                      <EstadoBadge codigo={order.estado_codigo} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-500">
                      {order.forma_pago_codigo}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-medium text-gray-900">
                      ${order.total.toFixed(2)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-500">
                      {new Date(order.creado_en).toLocaleDateString('es-AR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-center text-sm text-gray-500">
                      {order.item_count}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-sm">
                      {canAdvance && (
                        <button
                          onClick={() => setAdvanceTarget(order)}
                          className="mr-2 font-medium text-indigo-600 hover:text-indigo-500"
                        >
                          Avanzar
                        </button>
                      )}
                      {canCancel && (
                        <button
                          onClick={() => setCancelTarget(order)}
                          className="font-medium text-red-600 hover:text-red-500"
                        >
                          Cancelar
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Pagina {page} de {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Anterior
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}

      {/* Advance Modal */}
      {advanceTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
            <h3 className="mb-2 text-lg font-semibold text-gray-900">
              Avanzar Pedido #{advanceTarget.id}
            </h3>
            <p className="mb-4 text-sm text-gray-600">
              Estado actual:{' '}
              <EstadoBadge codigo={advanceTarget.estado_codigo} />
              {' → '}
              <EstadoBadge
                codigo={NEXT_STATES[advanceTarget.estado_codigo]?.[0] ?? ''}
              />
            </p>

            <div className="mb-4">
              <label
                htmlFor="advance-comment"
                className="block text-sm font-medium text-gray-700"
              >
                Comentario (opcional)
              </label>
              <textarea
                id="advance-comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={2}
                placeholder="Comentario sobre el cambio de estado..."
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setAdvanceTarget(null)
                  setComment('')
                }}
                className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleAdvance}
                disabled={advanceMutation.isPending}
                className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50"
              >
                {advanceMutation.isPending ? 'Avanzando...' : 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Modal */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
            <h3 className="mb-2 text-lg font-semibold text-red-800">
              Cancelar Pedido #{cancelTarget.id}
            </h3>
            <p className="mb-4 text-sm text-gray-600">
              ¿Estas seguro de cancelar este pedido? Esta accion no se puede
              deshacer.
            </p>

            <div className="mb-4">
              <label
                htmlFor="cancel-comment"
                className="block text-sm font-medium text-gray-700"
              >
                Motivo (opcional)
              </label>
              <textarea
                id="cancel-comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={2}
                placeholder="Motivo de la cancelacion..."
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setCancelTarget(null)
                  setComment('')
                }}
                className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Volver
              </button>
              <button
                onClick={handleCancel}
                disabled={cancelMutation.isPending}
                className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500 disabled:opacity-50"
              >
                {cancelMutation.isPending ? 'Cancelando...' : 'Cancelar Pedido'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
