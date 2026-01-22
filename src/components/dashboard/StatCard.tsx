import { ArrowUpRight, ArrowDownRight } from 'lucide-react'

// Definimos las 'props' que nuestro componente aceptará
type StatCardProps = {
  title: string;
  value: string;
  change: string; // ej. "+3.6%"
  isPositive: boolean;
}

const StatCard = ({ title, value, change, isPositive }: StatCardProps) => {
  // Determinamos el color y el icono según si el cambio es positivo o negativo
  const changeColor = isPositive ? 'text-green-600' : 'text-primary-600';
  const ChangeIcon = isPositive ? ArrowUpRight : ArrowDownRight;

  return (
    // Contenedor principal de la tarjeta
    // bg-white: fondo blanco
    // p-6: padding
    // rounded-lg: bordes redondeados
    // shadow-sm: sombra sutil (como en el Figma)
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">

      {/* Título de la tarjeta (ej. Colaboradores activos) */}
      <div className="text-sm font-medium text-gray-500">{title}</div>

      {/* Contenedor para el valor y el cambio porcentual */}
      <div className="mt-2 flex items-baseline space-x-2">

        {/* Valor principal (ej. 124) */}
        <span className="text-3xl font-bold text-gray-900">{value}</span>

        {/* Cambio porcentual */}
        <span className={`flex items-center text-sm font-semibold ${changeColor}`}>
          <ChangeIcon size={16} className="mr-0.5" />
          {change}
        </span>
      </div>

      <p className="text-sm text-gray-400 mt-1">vs últimos 7 días</p>
    </div>
  )
}

export default StatCard