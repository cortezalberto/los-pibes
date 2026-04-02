// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface Props {
  selectedMethod: string | null
  onChange: (method: string) => void
}

// ---------------------------------------------------------------------------
// Hardcoded payment options (matching seed data)
// ---------------------------------------------------------------------------

const PAYMENT_METHODS = [
  { codigo: 'MERCADOPAGO', nombre: 'MercadoPago' },
  { codigo: 'EFECTIVO', nombre: 'Efectivo' },
  { codigo: 'TRANSFERENCIA', nombre: 'Transferencia bancaria' },
] as const

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function PaymentMethodSelector({ selectedMethod, onChange }: Props) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">
        Forma de pago
      </h2>

      <div className="space-y-2">
        {PAYMENT_METHODS.map((method) => (
          <label
            key={method.codigo}
            className={`flex cursor-pointer items-center gap-3 rounded-md border p-3 transition-colors ${
              selectedMethod === method.codigo
                ? 'border-indigo-500 bg-indigo-50'
                : 'border-gray-200 hover:bg-gray-50'
            }`}
          >
            <input
              type="radio"
              name="forma_pago"
              value={method.codigo}
              checked={selectedMethod === method.codigo}
              onChange={() => onChange(method.codigo)}
              className="h-4 w-4 border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span className="text-sm font-medium text-gray-900">
              {method.nombre}
            </span>
          </label>
        ))}
      </div>
    </div>
  )
}
