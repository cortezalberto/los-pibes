import type { HistorialEntry } from '@/types'

// ---------------------------------------------------------------------------
// Estado color map
// ---------------------------------------------------------------------------

const ESTADO_DOT_COLORS: Record<string, string> = {
  PENDIENTE: 'bg-yellow-400',
  CONFIRMADO: 'bg-blue-500',
  EN_PREPARACION: 'bg-indigo-500',
  LISTO: 'bg-purple-500',
  EN_CAMINO: 'bg-purple-600',
  ENTREGADO: 'bg-green-500',
  CANCELADO: 'bg-red-500',
}

const ESTADO_BADGE_COLORS: Record<string, string> = {
  PENDIENTE: 'bg-yellow-100 text-yellow-800',
  CONFIRMADO: 'bg-blue-100 text-blue-800',
  EN_PREPARACION: 'bg-indigo-100 text-indigo-800',
  LISTO: 'bg-purple-100 text-purple-800',
  EN_CAMINO: 'bg-purple-200 text-purple-900',
  ENTREGADO: 'bg-green-100 text-green-800',
  CANCELADO: 'bg-red-100 text-red-800',
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatTimestamp(iso: string): string {
  return new Date(iso).toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// ---------------------------------------------------------------------------
// HistorialTimeline
// ---------------------------------------------------------------------------

interface HistorialTimelineProps {
  historial: HistorialEntry[]
}

export function HistorialTimeline({ historial }: HistorialTimelineProps) {
  // Most recent at top
  const sorted = [...historial].sort(
    (a, b) => new Date(b.creado_en).getTime() - new Date(a.creado_en).getTime()
  )

  if (sorted.length === 0) {
    return (
      <p className="text-sm text-gray-500">Sin historial de estados.</p>
    )
  }

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {sorted.map((entry, idx) => {
          const isLast = idx === sorted.length - 1
          const dotColor =
            ESTADO_DOT_COLORS[entry.estado_codigo] ?? 'bg-gray-400'
          const badgeColor =
            ESTADO_BADGE_COLORS[entry.estado_codigo] ?? 'bg-gray-100 text-gray-800'

          return (
            <li key={entry.id}>
              <div className="relative pb-8">
                {/* Vertical line */}
                {!isLast && (
                  <span
                    className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                    aria-hidden="true"
                  />
                )}

                <div className="relative flex items-start gap-3">
                  {/* Dot */}
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center">
                    <span
                      className={`h-3 w-3 rounded-full ring-4 ring-white ${dotColor}`}
                    />
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeColor}`}
                      >
                        {entry.estado_codigo.replace(/_/g, ' ')}
                      </span>
                      <span className="text-xs text-gray-500">
                        {formatTimestamp(entry.creado_en)}
                      </span>
                    </div>

                    {entry.comentario && (
                      <p className="mt-1 text-sm text-gray-600">
                        {entry.comentario}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
