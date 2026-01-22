import { Switch } from '@headlessui/react'
import { useState } from 'react'

// --- Componente Reutilizable Corregido ---
const WidgetToggle = ({ label, defaultChecked = false }: { label: string, defaultChecked?: boolean }) => {
  const [enabled, setEnabled] = useState(defaultChecked)

  return (
    <div className="flex items-center">
      {/* El interruptor (Switch) */}
      <Switch
        checked={enabled}
        onChange={setEnabled}
        className={`${
          // --- ¡CAMBIO AQUÍ! ---
          // Cambiamos 'bg-primary-600' por 'bg-gray-800'
          enabled ? 'bg-gray-800' : 'bg-gray-300'
        } relative inline-flex h-6 w-11 items-center rounded-full transition-colors`}
      >
        {/* El círculo interior */}
        <span
          className={`${
            enabled ? 'translate-x-6' : 'translate-x-1'
          } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
        />
      </Switch>
      
      {/* La etiqueta (Label) */}
      <span className="ml-3 text-sm text-gray-700">{label}</span>
    </div>
  )
}


const WidgetsPersonalizables = () => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-800">
        Widgets personalizables
      </h3>
      <p className="text-sm text-gray-500 mb-6">
        Activa o desactiva los indicadores que quieres ver.
      </p>
      
      <div className="space-y-6">
        <WidgetToggle label="Colaboradores activos" defaultChecked={true} />
        <WidgetToggle label="Ingresos proyectados" defaultChecked={true} />
        <WidgetToggle label="Satisfacción del equipo" defaultChecked={true} />
        <WidgetToggle label="Tiempo de respuesta" />
      </div>
    </div>
  )
}

export default WidgetsPersonalizables