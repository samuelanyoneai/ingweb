import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { useDashboardStore } from '../../store/dashboardStore';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

type ActivityChartProps = {
  onDataSelect?: (data: { day: string; productivity: number; capacity: number }) => void;
}

const ActivityChart = ({ onDataSelect }: ActivityChartProps) => {
  const { weeklyActivity, loading } = useDashboardStore()

  // Preparar datos para el gráfico
  const labels = weeklyActivity.map(day => day.day)
  const productivityData = weeklyActivity.map(day => day.productivity)
  const capacityData = weeklyActivity.map(day => day.capacity)

  const data = {
    labels,
    datasets: [
      {
        label: 'Productividad',
        data: productivityData,
        borderColor: 'rgb(79, 70, 229)', // primary (indigo 600) en RGB
        backgroundColor: 'rgba(79, 70, 229, 0.1)', // Relleno primary transparente
        fill: true, // Le dice que rellene el área bajo la línea
        pointBackgroundColor: 'rgb(79, 70, 229)',
        pointBorderWidth: 0,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
      {
        label: 'Capacidad',
        data: capacityData,
        borderColor: 'rgb(51, 65, 85)', // Gris oscuro (línea punteada)
        backgroundColor: 'rgba(51, 65, 85, 0.05)',
        borderDash: [5, 5], // ¡Esto la hace punteada!
        fill: false, // Esta no tiene relleno
        pointBackgroundColor: 'rgb(51, 65, 85)',
        pointBorderWidth: 0,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        align: 'end' as const,
        labels: {
          usePointStyle: true,
          pointStyle: 'circle',
          boxWidth: 8,
        },
      },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
      },
    },
    scales: {
      x: {
        grid: { display: false },
      },
      y: {
        beginAtZero: true,
        min: 0,
        max: 100,
        ticks: { stepSize: 20 },
      },
    },
    tension: 0.4,
    onClick: (_event: any, elements: any[]) => {
      if (elements.length > 0 && onDataSelect && weeklyActivity.length > 0) {
        const index = elements[0].index;
        const dayData = weeklyActivity[index];
        onDataSelect({ 
          day: dayData.day, 
          productivity: dayData.productivity, 
          capacity: dayData.capacity 
        });
      }
    },
    onHover: (event: any, chartElement: any) => {
      event.native.target.style.cursor = chartElement[0] ? 'pointer' : 'default';
    }
  };

  if (loading || weeklyActivity.length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 mt-8">
        <h3 className="text-lg font-semibold text-gray-800">Actividad semanal</h3>
        <p className="text-sm text-gray-500 mb-4">
          Comparativo entre productividad y capacidad
        </p>
        <div className="h-[300px] flex items-center justify-center">
          <div className="text-gray-400">Cargando datos...</div>
        </div>
      </div>
    );
  }

  return (
    // Contenedor de la tarjeta del gráfico
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 mt-8">
      <h3 className="text-lg font-semibold text-gray-800">Actividad semanal</h3>
      <p className="text-sm text-gray-500 mb-4">
        Comparativo entre productividad y capacidad (Click para ver detalles)
      </p>

      {/* Contenedor del gráfico con altura fija */}
      <div style={{ height: '300px' }}>
        <Line options={options} data={data} />
      </div>
    </div>
  );
};

export default ActivityChart;