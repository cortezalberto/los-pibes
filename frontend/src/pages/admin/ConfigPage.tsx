import { useState } from 'react'
import toast from 'react-hot-toast'
import { useConfig, useUpdateConfig } from '@/hooks/useAdmin'
import type { ConfigItem } from '@/hooks/useAdmin'

// ---------------------------------------------------------------------------
// Editable Row
// ---------------------------------------------------------------------------

function ConfigRow({
  config,
  onSave,
  isSaving,
}: {
  config: ConfigItem
  onSave: (id: number, valor: string) => void
  isSaving: boolean
}) {
  const [valor, setValor] = useState(config.valor)
  const isDirty = valor !== config.valor

  return (
    <tr className="hover:bg-gray-50">
      <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
        {config.clave}
      </td>
      <td className="px-6 py-4">
        <input
          type="text"
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
        />
      </td>
      <td className="px-6 py-4 text-sm text-gray-500">
        {config.descripcion ?? '—'}
      </td>
      <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
        <button
          onClick={() => onSave(config.id, valor)}
          disabled={!isDirty || isSaving}
          className="font-medium text-indigo-600 hover:text-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Guardar
        </button>
      </td>
    </tr>
  )
}

// ---------------------------------------------------------------------------
// Config Page
// ---------------------------------------------------------------------------

export default function ConfigPage() {
  const { data: configs = [], isLoading } = useConfig()
  const updateMutation = useUpdateConfig()

  const handleSave = async (id: number, valor: string) => {
    try {
      await updateMutation.mutateAsync({ id, valor })
      toast.success('Configuración actualizada')
    } catch {
      // toast shown by axios interceptor
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <p className="text-gray-500">Cargando configuración...</p>
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">
          Configuración del Sistema
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Editá los valores de configuración del sistema.
        </p>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Clave
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Valor
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Descripción
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {configs.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-6 py-8 text-center text-gray-500"
                >
                  No hay configuraciones registradas.
                </td>
              </tr>
            ) : (
              configs.map((config) => (
                <ConfigRow
                  key={config.id}
                  config={config}
                  onSave={handleSave}
                  isSaving={updateMutation.isPending}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
