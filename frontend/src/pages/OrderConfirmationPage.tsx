import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { usePedido } from '@/hooks/usePedidos'
import { PaymentFlow } from '@/features/store/PaymentFlow'
import {
  usePaymentStore,
  selectResetPayment,
} from '@/shared/stores/paymentStore'

// ---------------------------------------------------------------------------
// Estado badge helper
// ---------------------------------------------------------------------------

function EstadoBadge({ codigo }: { codigo: string }) {
  const colorMap: Record<string, string> = {
    PENDIENTE: 'bg-yellow-100 text-yellow-800',
    CONFIRMADO: 'bg-blue-100 text-blue-800',
    EN_PREPARACION: 'bg-blue-100 text-blue-800',
    LISTO: 'bg-green-100 text-green-800',
    EN_CAMINO: 'bg-indigo-100 text-indigo-800',
    ENTREGADO: 'bg-green-200 text-green-900',
    CANCELADO: 'bg-red-100 text-red-800',
  }

  const classes = colorMap[codigo] ?? 'bg-gray-100 text-gray-800'

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${classes}`}
    >
      {codigo}
    </span>
  )
}

// ---------------------------------------------------------------------------
// OrderConfirmationPage
// ---------------------------------------------------------------------------

export default function OrderConfirmationPage() {
  const { id } = useParams<{ id: string }>()
  const pedidoId = id ? Number(id) : null
  const { data: pedido, isLoading, isError } = usePedido(pedidoId)
  const resetPayment = usePaymentStore(selectResetPayment)

  // Reset payment store when leaving this page
  useEffect(() => {
    return () => {
      resetPayment()
    }
  }, [resetPayment])

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-500">Cargando pedido...</p>
      </div>
    )
  }

  if (isError || !pedido) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-red-600">
          Error al cargar el pedido
        </h1>
        <p className="mt-2 text-gray-600">
          No se pudo encontrar el pedido solicitado.
        </p>
        <Link
          to="/catalogo"
          className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-500"
        >
          Volver al catalogo
        </Link>
      </div>
    )
  }

  const isMercadoPago = pedido.forma_pago_codigo === 'MERCADOPAGO'
  const isOfflinePayment =
    pedido.forma_pago_codigo === 'EFECTIVO' ||
    pedido.forma_pago_codigo === 'TRANSFERENCIA'

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      {/* Success header */}
      <div className="text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
          <svg
            className="h-8 w-8 text-green-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-gray-900">
          Pedido #{pedido.id} creado exitosamente
        </h1>

        <div className="mt-4">
          <EstadoBadge codigo={pedido.estado_codigo} />
        </div>

        <p className="mt-4 text-lg font-semibold text-gray-900">
          Total: ${pedido.total.toFixed(2)}
        </p>

        {pedido.notas && (
          <p className="mt-2 text-sm text-gray-500">
            Notas: {pedido.notas}
          </p>
        )}
      </div>

      {/* Payment flow for MercadoPago */}
      {isMercadoPago && (
        <div className="mt-8">
          <PaymentFlow pedidoId={pedido.id} />
        </div>
      )}

      {/* Offline payment message */}
      {isOfflinePayment && (
        <div className="mt-8 rounded-lg border border-blue-200 bg-blue-50 p-6 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
            <svg
              className="h-5 w-5 text-blue-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h3 className="text-sm font-semibold text-blue-800">
            Pago por {pedido.forma_pago_codigo === 'EFECTIVO' ? 'efectivo' : 'transferencia'}
          </h3>
          <p className="mt-1 text-sm text-blue-600">
            Tu pedido fue creado. Coordina el pago con el local.
          </p>
        </div>
      )}

      {/* Next steps by payment method */}
      <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-5">
        <h3 className="text-sm font-semibold text-gray-900">
          Proximos pasos
        </h3>
        {isMercadoPago && (
          <p className="mt-1 text-sm text-gray-600">
            Completa el pago con MercadoPago. Una vez confirmado, tu pedido
            sera procesado automaticamente.
          </p>
        )}
        {pedido.forma_pago_codigo === 'EFECTIVO' && (
          <p className="mt-1 text-sm text-gray-600">
            Prepara el monto exacto (${pedido.total.toFixed(2)}) para abonar
            al momento de la entrega.
          </p>
        )}
        {pedido.forma_pago_codigo === 'TRANSFERENCIA' && (
          <p className="mt-1 text-sm text-gray-600">
            Realiza la transferencia y coordina con el local para confirmar el
            pago. Tu pedido quedara en espera hasta la confirmacion.
          </p>
        )}
      </div>

      {/* Navigation links */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          to={`/mis-pedidos/${pedido.id}`}
          className="rounded-md bg-indigo-600 px-6 py-2.5 text-center text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
        >
          Ver detalle del pedido
        </Link>
        <Link
          to="/mis-pedidos"
          className="rounded-md border border-gray-300 bg-white px-6 py-2.5 text-center text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50"
        >
          Ver todos mis pedidos
        </Link>
        <Link
          to="/catalogo"
          className="rounded-md border border-gray-300 bg-white px-6 py-2.5 text-center text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50"
        >
          Volver al catalogo
        </Link>
      </div>
    </div>
  )
}
