import { BarChart2 } from 'lucide-react'

type DetalleDiaProps = {
  data?: {
    day: string;
    productivity: number;
    capacity: number;
  } | null;
}

const DetalleDia = ({ data }: DetalleDiaProps) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 h-full">
      <h3 className="text-lg font-semibold text-gray-800">Detalle del día</h3>
      <p className="text-sm text-gray-500 mb-4">
        {data ? `Métricas para el ${data.day}` : 'Selecciona un punto del gráfico para revisar detalles.'}
      </p>

      {data ? (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between p-3 bg-indigo-50 rounded-lg">
            <span className="text-sm font-medium text-indigo-700">Productividad</span>
            <span className="text-xl font-bold text-indigo-800">{data.productivity}%</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="text-sm font-medium text-gray-700">Capacidad</span>
            <span className="text-xl font-bold text-gray-800">{data.capacity}%</span>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-500 mb-2">Análisis rápido:</p>
            <p className="text-sm text-gray-700">
              {data.productivity > data.capacity
                ? '¡Excelente! La productividad superó la capacidad estimada.'
                : 'La productividad estuvo por debajo de la capacidad. Posible cuello de botella.'}
            </p>
          </div>
        </div>
      ) : (
        /* Contenedor gris (simulando el placeholder) */
        <div className="flex flex-col items-center justify-center bg-gray-50 h-40 rounded-lg border border-gray-200 border-dashed">
          <BarChart2 size={32} className="text-gray-400" />
          <p className="text-sm text-gray-500 mt-2">
            Haz click en el gráfico
          </p>
        </div>
      )}
    </div>
  )
}

export default DetalleDia