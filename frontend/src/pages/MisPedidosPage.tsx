import { PedidosList } from '@/features/pedidos/PedidosList'

export default function MisPedidosPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-3xl font-bold text-gray-900">Mis Pedidos</h1>
      <PedidosList />
    </div>
  )
}
