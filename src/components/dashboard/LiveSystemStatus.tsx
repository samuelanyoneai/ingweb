import { Line } from 'react-chartjs-2';
import { useDashboardStore } from '../../store/dashboardStore';

const LiveSystemStatus = () => {
  const { systemStatus, loading } = useDashboardStore()

  // Opciones para el mini-gráfico
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
    scales: { x: { display: false }, y: { display: false } },
    elements: { point: { radius: 0 } },
    tension: 0.4,
  };

  // Datos para el mini-gráfico
  const data = {
    labels: [1, 2, 3, 4, 5, 6, 7],
    datasets: [
      {
        label: 'Uptime',
        data: systemStatus?.recentData || [5, 6, 4, 7, 5, 6, 5],
        borderColor: 'rgb(79, 70, 229)', 
        fill: false,
      },
    ],
  };

  const uptimeValue = systemStatus?.uptime || 98.6

  return (
    <div className="bg-primary-50 p-4 rounded-lg border border-primary-100 shadow-sm">
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs font-bold uppercase text-primary-600">
          Live System Status
        </span>
      </div>
      <div className="flex items-baseline space-x-2">
        <span className="text-sm font-medium text-gray-700">Tiempo real</span>
      </div>
      <div className="flex justify-between items-end">
        {loading ? (
          <div className="h-8 w-20 bg-primary-200 animate-pulse rounded" />
        ) : (
          <span className="text-2xl font-bold text-primary-700">{uptimeValue}%</span>
        )}
        <span className="text-xs font-medium text-gray-600">uptime</span>
      </div>

      {/* Contenedor del mini-gráfico */}
      <div className="h-12 mt-2">
        <Line options={options} data={data} />
      </div>
    </div>
  );
};

export default LiveSystemStatus;