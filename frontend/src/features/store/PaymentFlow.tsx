import { useEffect, useRef } from 'react'
import { initMercadoPago, Wallet } from '@mercadopago/sdk-react'
import {
  usePaymentStore,
  selectPaymentStatus,
  selectSetPaymentStatus,
} from '@/shared/stores/paymentStore'
import { useCreatePreference, usePaymentStatus } from '@/hooks/usePagos'

// ---------------------------------------------------------------------------
// Init MP SDK (only once)
// ---------------------------------------------------------------------------

const MP_PUBLIC_KEY = import.meta.env.VITE_MP_PUBLIC_KEY as string | undefined

let mpInitialized = false
if (MP_PUBLIC_KEY) {
  initMercadoPago(MP_PUBLIC_KEY, { locale: 'es-AR' })
  mpInitialized = true
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface Props {
  pedidoId: number
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function PaymentFlow({ pedidoId }: Props) {
  const status = usePaymentStore(selectPaymentStatus)
  const setStatus = usePaymentStore(selectSetPaymentStatus)
  const preferenceCreated = useRef(false)

  // Create MP preference
  const preferenceMutation = useCreatePreference()

  // Poll payment status once preference is created
  const shouldPoll =
    preferenceMutation.isSuccess && status !== 'success' && status !== 'failure'

  const paymentStatusQuery = usePaymentStatus(pedidoId, shouldPoll)

  // Request preference on mount (once)
  useEffect(() => {
    if (preferenceCreated.current) return
    preferenceCreated.current = true
    setStatus('processing')
    preferenceMutation.mutate(pedidoId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pedidoId])

  // Sync polled status to store
  useEffect(() => {
    if (!paymentStatusQuery.data) return
    const mpStatus = paymentStatusQuery.data.mp_status

    if (mpStatus === 'approved') {
      setStatus('success')
    } else if (mpStatus === 'rejected') {
      setStatus('failure')
    } else if (mpStatus === 'pending' || mpStatus === 'in_process') {
      setStatus('pending')
    }
  }, [paymentStatusQuery.data, setStatus])

  // -----------------------------------------------------------------------
  // Error creating preference
  // -----------------------------------------------------------------------
  if (preferenceMutation.isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
          <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-red-800">
          Error al crear la preferencia de pago
        </h3>
        <p className="mt-2 text-sm text-red-600">
          No se pudo iniciar el proceso de pago. Intentá de nuevo.
        </p>
        <button
          onClick={() => {
            preferenceCreated.current = false
            preferenceMutation.reset()
            setStatus('processing')
            preferenceMutation.mutate(pedidoId)
          }}
          className="mt-4 rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500"
        >
          Reintentar
        </button>
      </div>
    )
  }

  // -----------------------------------------------------------------------
  // Loading preference
  // -----------------------------------------------------------------------
  if (preferenceMutation.isPending || !preferenceMutation.data) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-6 text-center">
        <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        <p className="text-sm text-gray-600">Preparando el pago con MercadoPago...</p>
      </div>
    )
  }

  // -----------------------------------------------------------------------
  // Payment completed states
  // -----------------------------------------------------------------------
  if (status === 'success') {
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 p-6 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
          <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-green-800">Pago aprobado</h3>
        <p className="mt-2 text-sm text-green-600">
          Tu pago fue procesado exitosamente.
        </p>
      </div>
    )
  }

  if (status === 'failure') {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
          <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-red-800">Pago rechazado</h3>
        <p className="mt-2 text-sm text-red-600">
          El pago no pudo ser procesado. Podés intentar de nuevo.
        </p>
      </div>
    )
  }

  // -----------------------------------------------------------------------
  // Preference ready — show Wallet brick or fallback button
  // -----------------------------------------------------------------------
  const { preference_id, init_point } = preferenceMutation.data

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6">
      <h3 className="mb-4 text-lg font-semibold text-gray-900">
        Pagar con MercadoPago
      </h3>

      {status === 'pending' && (
        <div className="mb-4 rounded-md bg-yellow-50 p-3 text-sm text-yellow-800">
          Tu pago está pendiente de confirmación. Esperando respuesta de MercadoPago...
        </div>
      )}

      {/* Try Wallet brick if MP SDK initialized */}
      {mpInitialized ? (
        <div className="mp-wallet-container">
          <Wallet
            initialization={{ preferenceId: preference_id }}
            onError={() => {
              // Fallback: if Wallet brick fails, open init_point directly
              window.open(init_point, '_blank')
            }}
          />
        </div>
      ) : (
        /* Fallback: simple button to open MP checkout */
        <a
          href={init_point}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-blue-500 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-400"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15l-5-5 1.41-1.41L11 14.17l7.59-7.59L20 8l-9 9z" />
          </svg>
          Pagar con MercadoPago
        </a>
      )}

      {shouldPoll && (
        <p className="mt-3 text-center text-xs text-gray-400">
          Verificando estado del pago...
        </p>
      )}
    </div>
  )
}
