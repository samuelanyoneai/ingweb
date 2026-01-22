import { Switch } from '@headlessui/react'
import { useState } from 'react'

// --- 1. Sub-componente: Un solo Interruptor de Canal ---
type ChannelToggleProps = {
  label: string;
  defaultEnabled?: boolean;
}
const ChannelToggle = ({ label, defaultEnabled = false }: ChannelToggleProps) => {
  const [enabled, setEnabled] = useState(defaultEnabled)
  return (
    <div className="flex flex-col items-center space-y-1">
      <span className="text-xs font-medium text-gray-600">{label}</span>
      <Switch
        checked={enabled}
        onChange={setEnabled}
        className={`${enabled ? 'bg-gray-800' : 'bg-gray-300'
          } relative inline-flex h-6 w-11 items-center rounded-full transition-colors`}
      >
        <span
          className={`${enabled ? 'translate-x-6' : 'translate-x-1'
            } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
        />
      </Switch>
    </div>
  )
}


// --- 2. Sub-componente: Fila de Configuración de Alerta ---
type NotificationSettingRowProps = {
  title: string;
  description: string;
}
const NotificationSettingRow = ({ title, description }: NotificationSettingRowProps) => {
  return (
    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start py-5 border-b border-gray-200 gap-4 sm:gap-0">
      <div>
        <h3 className="text-md font-semibold text-gray-800">{title}</h3>
        <p className="text-sm text-gray-500">{description}</p>
      </div>
      <div className="grid grid-cols-3 gap-x-6 pt-1 w-full sm:w-auto justify-items-center sm:justify-items-start">
        <ChannelToggle label="Email" defaultEnabled={true} />
        <ChannelToggle label="SMS" />
        <ChannelToggle label="WhatsApp" defaultEnabled={true} />
      </div>
    </div>
  )
}


// --- 3. El Componente de la Página ---
const NotificationsPage = () => {
  return (
    <div className="h-full">
      {/* === FILA 1: CABECERO === */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">
          Notificaciones
        </h1>
        <p className="mt-2 text-gray-600">
          Gestiona cómo y cuándo recibes alertas del sistema.
        </p>
      </div>

      {/* === FILA 2: TARJETA DE CONFIGURACIONES === */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">

        <h2 className="text-xl font-semibold mb-2">Alertas Principales</h2>
        <p className="text-sm text-gray-500 mb-4">
          Selecciona los canales para cada tipo de alerta.
        </p>

        {/* Lista de Filas de Configuración */}
        <div>
          <NotificationSettingRow
            title="Menciones"
            description="Cuando alguien te mencione en un comentario."
          />
          <NotificationSettingRow
            title="Actividad del Equipo"
            description="Cuando un miembro complete una tarea clave."
          />
          <NotificationSettingRow
            title="Reportes Semanales"
            description="Recibir un resumen de productividad cada lunes."
          />
          <NotificationSettingRow
            title="Alertas del Sistema"
            description="Mantenimiento programado o alertas de seguridad."
          />

          {/* --- ¡NUEVA FILA AÑADIDA AQUÍ! --- */}
          <NotificationSettingRow
            title="Recordatorios de Vacaciones"
            description="Recibir un aviso un día antes de tu retorno al trabajo."
          />
        </div>

        {/* Botón de acción */}
        <div className="mt-6 flex justify-end">
          <button className="bg-gray-800 text-white font-semibold py-2 px-5 rounded-lg hover:bg-gray-700 transition-colors">
            Guardar Cambios
          </button>
        </div>
      </div>
    </div>
  )
}

export default NotificationsPage