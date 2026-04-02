import { Link, useParams } from 'react-router-dom'
import { usePedido } from '@/hooks/usePedidos'
import { PedidoDetail } from '@/features/pedidos/PedidoDetail'

export default function PedidoDetailPage() {
  const { id } = useParams<{ id: string }>()
  const pedidoId = id ? Number(id) : null
  const { data: pedido, isLoading, isError } = usePedido(pedidoId)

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
          to="/mis-pedidos"
          className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-500"
        >
          Volver a mis pedidos
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <PedidoDetail pedido={pedido} />
    </div>
  )
}
