import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { useMetrics } from '@/hooks/useAdmin'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0,
  }).format(value)
}

// ---------------------------------------------------------------------------
// KPI Card
// ---------------------------------------------------------------------------

function KpiCard({
  title,
  value,
  color,
}: {
  title: string
  value: string | number
  color: string
}) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <p className={`mt-2 text-3xl font-bold ${color}`}>{value}</p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Dashboard Page
// ---------------------------------------------------------------------------

export default function DashboardPage() {
  const { data: metrics, isLoading, isError } = useMetrics()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <p className="text-lg text-gray-500">Cargando métricas...</p>
      </div>
    )
  }

  if (isError || !metrics) {
    return (
      <div className="p-8">
        <p className="text-red-600">Error al cargar las métricas.</p>
      </div>
    )
  }

  // Prepare chart data
  const estadoData = Object.entries(metrics.pedidos_por_estado).map(
    ([estado, count]) => ({
      estado,
      cantidad: count,
    })
  )

  const topProductosData = metrics.top_productos.map((p) => ({
    nombre: p.nombre.length > 20 ? p.nombre.slice(0, 20) + '...' : p.nombre,
    vendidos: p.total_vendido,
  }))

  return (
    <div className="p-8">
      <h1 className="mb-6 text-3xl font-bold text-gray-900">Dashboard</h1>

      {/* KPI Cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total Ventas"
          value={formatCurrency(metrics.total_ventas)}
          color="text-green-600"
        />
        <KpiCard
          title="Total Pedidos"
          value={metrics.total_pedidos}
          color="text-blue-600"
        />
        <KpiCard
          title="Usuarios Activos"
          value={metrics.total_usuarios}
          color="text-indigo-600"
        />
        <KpiCard
          title="Productos Top"
          value={metrics.top_productos.length}
          color="text-purple-600"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Pedidos por Estado */}
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Pedidos por Estado
          </h2>
          {estadoData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={estadoData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="estado" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="cantidad" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="py-12 text-center text-gray-400">
              No hay datos de pedidos.
            </p>
          )}
        </div>

        {/* Top 5 Productos */}
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Top 5 Productos Más Vendidos
          </h2>
          {topProductosData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topProductosData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" allowDecimals={false} />
                <YAxis
                  dataKey="nombre"
                  type="category"
                  width={150}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip />
                <Bar dataKey="vendidos" fill="#10b981" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="py-12 text-center text-gray-400">
              No hay datos de productos.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
