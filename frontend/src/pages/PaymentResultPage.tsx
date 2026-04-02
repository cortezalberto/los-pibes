import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  usePaymentStore,
  selectPaymentStatus,
  selectSetPaymentStatus,
  selectResetPayment,
} from '@/shared/stores/paymentStore'
import { usePaymentStatus } from '@/hooks/usePagos'

// ---------------------------------------------------------------------------
// PaymentResultPage
// ---------------------------------------------------------------------------
// MercadoPago redirects back here with query params:
//   ?status=approved|rejected|pending
//   &payment_id=X
//   &external_reference=Y  (pedido_id)
// ---------------------------------------------------------------------------

export default function PaymentResultPage() {
  const [searchParams] = useSearchParams()
  const mpStatus = searchParams.get('status') ?? ''
  const externalRef = searchParams.get('external_reference') ?? ''
  const pedidoId = externalRef ? Number(externalRef) : null

  const status = usePaymentStore(selectPaymentStatus)
  const setStatus = usePaymentStore(selectSetPaymentStatus)
  const resetPayment = usePaymentStore(selectResetPayment)

  // Determine initial status from query params
  useEffect(() => {
    if (mpStatus === 'approved') {
      setStatus('success')
    } else if (mpStatus === 'rejected') {
      setStatus('failure')
    } else if (mpStatus === 'pending' || mpStatus === 'in_process') {
      setStatus('pending')
    }

    return () => {
      resetPayment()
    }
  }, [mpStatus, setStatus, resetPayment])

  // Poll payment status if pending
  const shouldPoll = status === 'pending' && pedidoId !== null
  const paymentQuery = usePaymentStatus(pedidoId, shouldPoll)

  // Sync polled status
  useEffect(() => {
    if (!paymentQuery.data) return
    const polledStatus = paymentQuery.data.mp_status
    if (polledStatus === 'approved') {
      setStatus('success')
    } else if (polledStatus === 'rejected') {
      setStatus('failure')
    }
  }, [paymentQuery.data, setStatus])

  // -----------------------------------------------------------------------
  // Approved
  // -----------------------------------------------------------------------
  if (status === 'success' || mpStatus === 'approved') {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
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

        <h1 className="text-2xl font-bold text-gray-900">Pago aprobado</h1>
        <p className="mt-2 text-gray-600">
          Tu pago fue procesado exitosamente. ¡Gracias por tu compra!
        </p>

        {pedidoId && (
          <p className="mt-1 text-sm text-gray-500">
            Pedido #{pedidoId}
          </p>
        )}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            to="/mis-pedidos"
            className="rounded-md bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
          >
            Ver mis pedidos
          </Link>
          <Link
            to="/catalogo"
            className="rounded-md border border-gray-300 bg-white px-6 py-2.5 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50"
          >
            Volver al catalogo
          </Link>
        </div>
      </div>
    )
  }

  // -----------------------------------------------------------------------
  // Rejected
  // -----------------------------------------------------------------------
  if (status === 'failure' || mpStatus === 'rejected') {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
          <svg
            className="h-8 w-8 text-red-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-gray-900">Pago rechazado</h1>
        <p className="mt-2 text-gray-600">
          El pago no pudo ser procesado. Podés intentar de nuevo o contactar al local.
        </p>

        {pedidoId && (
          <p className="mt-1 text-sm text-gray-500">
            Pedido #{pedidoId}
          </p>
        )}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            to="/mis-pedidos"
            className="rounded-md bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
          >
            Ver mis pedidos
          </Link>
          <Link
            to="/catalogo"
            className="rounded-md border border-gray-300 bg-white px-6 py-2.5 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50"
          >
            Volver al catalogo
          </Link>
        </div>
      </div>
    )
  }

  // -----------------------------------------------------------------------
  // Pending
  // -----------------------------------------------------------------------
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-yellow-100">
        <svg
          className="h-8 w-8 text-yellow-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>

      <h1 className="text-2xl font-bold text-gray-900">Pago pendiente</h1>
      <p className="mt-2 text-gray-600">
        Tu pago está siendo procesado. Te notificaremos cuando se confirme.
      </p>

      {pedidoId && (
        <p className="mt-1 text-sm text-gray-500">
          Pedido #{pedidoId}
        </p>
      )}

      {shouldPoll && (
        <div className="mt-4">
          <div className="mx-auto h-6 w-6 animate-spin rounded-full border-4 border-yellow-600 border-t-transparent" />
          <p className="mt-2 text-xs text-gray-400">
            Verificando estado del pago...
          </p>
        </div>
      )}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          to="/mis-pedidos"
          className="rounded-md bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
        >
          Ver mis pedidos
        </Link>
        <Link
          to="/catalogo"
          className="rounded-md border border-gray-300 bg-white px-6 py-2.5 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50"
        >
          Volver al catalogo
        </Link>
      </div>
    </div>
  )
}
