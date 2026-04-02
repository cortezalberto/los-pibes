import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useCancelOrder } from '@/hooks/usePagos'
import { HistorialTimeline } from '@/shared/components/HistorialTimeline'
import type { Pedido } from '@/types'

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
      className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${classes}`}
    >
      {codigo.replace(/_/g, ' ')}
    </span>
  )
}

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

const FORMA_PAGO_LABELS: Record<string, string> = {
  EFECTIVO: 'Efectivo',
  TRANSFERENCIA: 'Transferencia',
  MERCADOPAGO: 'MercadoPago',
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface PedidoDetailProps {
  pedido: Pedido
}

// ---------------------------------------------------------------------------
// PedidoDetail
// ---------------------------------------------------------------------------

export function PedidoDetail({ pedido }: PedidoDetailProps) {
  const navigate = useNavigate()
  const cancelMutation = useCancelOrder()
  const [showCancelConfirm, setShowCancelConfirm] = useState(false)

  const canCancel = pedido.estado_codigo === 'PENDIENTE'

  const handleCancel = useCallback(async () => {
    try {
      await cancelMutation.mutateAsync({
        pedidoId: pedido.id,
        comentario: 'Cancelado por el cliente',
      })
      toast.success('Pedido cancelado exitosamente')
      navigate('/mis-pedidos')
    } catch {
      // Error handled by axios interceptor
    } finally {
      setShowCancelConfirm(false)
    }
  }, [cancelMutation, pedido.id, navigate])

  // Parse direccion_snapshot
  const direccion = pedido.direccion_snapshot

  return (
    <div className="space-y-8">
      {/* ----------------------------------------------------------------- */}
      {/* Header */}
      {/* ----------------------------------------------------------------- */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Pedido #{pedido.id}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-500">
            <EstadoBadge codigo={pedido.estado_codigo} />
            <span>{formatDate(pedido.creado_en)}</span>
            <span className="rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">
              {FORMA_PAGO_LABELS[pedido.forma_pago_codigo] ?? pedido.forma_pago_codigo}
            </span>
          </div>
        </div>

        <button
          onClick={() => navigate('/mis-pedidos')}
          className="self-start rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
        >
          &larr; Volver
        </button>
      </div>

      {/* ----------------------------------------------------------------- */}
      {/* Direccion snapshot */}
      {/* ----------------------------------------------------------------- */}
      {direccion && (
        <section className="rounded-lg border border-gray-200 bg-gray-50 p-4">
          <h2 className="mb-2 text-sm font-semibold text-gray-900">
            Direccion de entrega
          </h2>
          <p className="text-sm text-gray-600">
            {[
              direccion.calle,
              direccion.numero,
              direccion.piso ? `Piso ${direccion.piso}` : null,
              direccion.departamento ? `Depto ${direccion.departamento}` : null,
            ]
              .filter(Boolean)
              .join(' ')}
          </p>
          <p className="text-sm text-gray-500">
            {[direccion.ciudad, direccion.codigo_postal]
              .filter(Boolean)
              .join(' - ')}
          </p>
          {direccion.referencia && (
            <p className="mt-1 text-xs text-gray-400">
              Ref: {direccion.referencia}
            </p>
          )}
        </section>
      )}

      {/* ----------------------------------------------------------------- */}
      {/* Items table */}
      {/* ----------------------------------------------------------------- */}
      <section>
        <h2 className="mb-3 text-sm font-semibold text-gray-900">
          Items del pedido
        </h2>
        <div className="overflow-hidden rounded-lg border border-gray-200 shadow-sm">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Producto
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                  Precio
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                  Cant.
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                  Subtotal
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Personalizacion
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {pedido.detalles.map((detalle) => {
                // personalizacion is a dict with excluded_ingredients or similar
                const exclusiones = detalle.personalizacion
                  ? (detalle.personalizacion as Record<string, unknown>)
                  : null
                const excludedIds =
                  exclusiones && Array.isArray(exclusiones.excluded_ingredient_ids)
                    ? (exclusiones.excluded_ingredient_ids as number[])
                    : []

                return (
                  <tr key={detalle.id}>
                    <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-gray-900">
                      {detalle.nombre_snapshot}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-gray-500">
                      ${detalle.precio_snapshot.toFixed(2)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-center text-sm text-gray-500">
                      {detalle.cantidad}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-medium text-gray-900">
                      ${detalle.subtotal.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {excludedIds.length > 0 ? (
                        <span className="text-xs text-orange-600">
                          Sin ingredientes: {excludedIds.join(', ')}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* ----------------------------------------------------------------- */}
      {/* Total */}
      {/* ----------------------------------------------------------------- */}
      <div className="flex items-center justify-between rounded-lg bg-gray-50 p-4">
        <div className="space-y-1">
          {pedido.costo_envio > 0 && (
            <p className="text-sm text-gray-500">
              Envio: ${pedido.costo_envio.toFixed(2)}
            </p>
          )}
          {pedido.notas && (
            <p className="text-xs text-gray-400">Notas: {pedido.notas}</p>
          )}
        </div>
        <p className="text-xl font-bold text-gray-900">
          Total: ${pedido.total.toFixed(2)}
        </p>
      </div>

      {/* ----------------------------------------------------------------- */}
      {/* Historial Timeline */}
      {/* ----------------------------------------------------------------- */}
      <section>
        <h2 className="mb-3 text-sm font-semibold text-gray-900">
          Historial de estados
        </h2>
        <HistorialTimeline historial={pedido.historial} />
      </section>

      {/* ----------------------------------------------------------------- */}
      {/* Cancel button (only PENDIENTE) */}
      {/* ----------------------------------------------------------------- */}
      {canCancel && (
        <div className="border-t border-gray-200 pt-6">
          {!showCancelConfirm ? (
            <button
              onClick={() => setShowCancelConfirm(true)}
              className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500"
            >
              Cancelar Pedido
            </button>
          ) : (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4">
              <p className="mb-3 text-sm text-red-800">
                ¿Estas seguro de cancelar este pedido? Esta accion no se puede
                deshacer.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleCancel}
                  disabled={cancelMutation.isPending}
                  className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500 disabled:opacity-50"
                >
                  {cancelMutation.isPending
                    ? 'Cancelando...'
                    : 'Si, cancelar pedido'}
                </button>
                <button
                  onClick={() => setShowCancelConfirm(false)}
                  className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  No, volver
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
