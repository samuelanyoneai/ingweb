import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../store/appStore'
import { useDashboardStore } from '../store/dashboardStore'
import { useCustomizationStore } from '../store/customizationStore'
import StatCard from '../components/dashboard/StatCard'
import ActivityChart from '../components/dashboard/ActivityChart'
import LiveSystemStatus from '../components/dashboard/LiveSystemStatus'
import WidgetsPersonalizables from '../components/dashboard/WidgetsPersonalizables'
import DetalleDia from '../components/dashboard/DetalleDia'
import EmployeeDashboard from '../components/dashboard/EmployeeDashboard'

const DashboardPage = () => {
  const navigate = useNavigate()
  const { user } = useAppStore()
  const { dashboardStats, loadAllDashboardData, loading } = useDashboardStore()
  const { getEffectiveCustomization } = useCustomizationStore()
  const [selectedData, setSelectedData] = useState<{ day: string; productivity: number; capacity: number } | null>(null)
  
  // Obtener configuracion de widgets
  const customization = getEffectiveCustomization()
  const widgetsConfig = useMemo(() => {
    return [...customization.widgets_config].sort((a, b) => a.order - b.order)
  }, [customization.widgets_config])
  
  // Helper para verificar si un widget es visible
  const isWidgetVisible = (widgetId: string) => {
    const widget = widgetsConfig.find(w => w.id === widgetId)
    return widget?.visible ?? true
  }

  // Redirigir SuperAdmin a su dashboard específico
  useEffect(() => {
    if (user?.role === 'SuperAdmin') {
      navigate('/superadmin')
    }
  }, [user, navigate])

  // Cargar datos al montar el componente
  useEffect(() => {
    if (user?.role !== 'Empleado' && user?.role !== 'SuperAdmin' && user?.companyId) {
      loadAllDashboardData(user.companyId)
    }
  }, [user, loadAllDashboardData])

  // 1. VISTA DE EMPLEADO
  if (user?.role === 'Empleado') {
    return <EmployeeDashboard />
  }

  // 2. No mostrar nada mientras redirige al SuperAdmin
  if (user?.role === 'SuperAdmin') {
    return null
  }

  // 3. VISTA DE MANAGER / ADMIN (Dashboard Completo)
  // Renderizar widgets segun configuracion
  const renderWidget = (widgetId: string) => {
    if (!isWidgetVisible(widgetId)) return null
    
    switch (widgetId) {
      case 'live-status':
        return (
          <div key={widgetId} className="mb-6 md:mb-8">
            <LiveSystemStatus />
          </div>
        )
      case 'stat-cards':
        return (
          <div key={widgetId} className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 md:mb-8">
            {loading || !dashboardStats ? (
              <>
                <div className="bg-gray-100 animate-pulse h-32 rounded-lg" />
                <div className="bg-gray-100 animate-pulse h-32 rounded-lg" />
                <div className="bg-gray-100 animate-pulse h-32 rounded-lg" />
              </>
            ) : (
              <>
                <StatCard
                  title="Colaboradores activos"
                  value={dashboardStats.activeEmployees.total.toString()}
                  change={`${dashboardStats.activeEmployees.change >= 0 ? '+' : ''}${dashboardStats.activeEmployees.change}%`}
                  isPositive={dashboardStats.activeEmployees.change >= 0}
                />
                <StatCard
                  title="Ingresos proyectados"
                  value={`$${dashboardStats.projectedRevenue.total.toLocaleString('es-EC', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                  change={`${dashboardStats.projectedRevenue.change >= 0 ? '+' : ''}${dashboardStats.projectedRevenue.change}%`}
                  isPositive={dashboardStats.projectedRevenue.change >= 0}
                />
                <StatCard
                  title="Satisfaccion del equipo"
                  value={`${dashboardStats.teamSatisfaction.percentage}%`}
                  change={`${dashboardStats.teamSatisfaction.change >= 0 ? '+' : ''}${dashboardStats.teamSatisfaction.change}%`}
                  isPositive={dashboardStats.teamSatisfaction.change >= 0}
                />
              </>
            )}
          </div>
        )
      case 'activity-chart':
        return (
          <div key={widgetId} className="lg:col-span-2">
            <ActivityChart onDataSelect={setSelectedData} />
          </div>
        )
      case 'widgets-personalizables':
        return <WidgetsPersonalizables key={widgetId} />
      case 'detalle-dia':
        return <DetalleDia key={widgetId} data={selectedData} />
      default:
        return null
    }
  }
  
  // Separar widgets en top-level y sidebar
  const topLevelWidgets = ['live-status', 'stat-cards']
  const chartWidget = 'activity-chart'
  const sidebarWidgets = ['widgets-personalizables', 'detalle-dia']
  
  return (
    <div>
      {/* === FILA 1: TITULO === */}
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
          Gestion inteligente de {user?.companyName || 'tu empresa'}
        </h1>
        <p className="mt-2 text-gray-600">
          Monitorea equipos, tareas y objetivos con datos en tiempo real.
        </p>
      </div>

      {/* Widgets de nivel superior (ordenados segun configuracion) */}
      {widgetsConfig
        .filter(w => topLevelWidgets.includes(w.id))
        .map(w => renderWidget(w.id))}

      {/* === FILA DE GRAFICO + WIDGETS SIDEBAR === */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Grafico */}
        {renderWidget(chartWidget)}

        {/* Sidebar widgets (ordenados segun configuracion) */}
        <div className="space-y-6">
          {widgetsConfig
            .filter(w => sidebarWidgets.includes(w.id))
            .map(w => renderWidget(w.id))}
        </div>
      </div>
    </div>
  )
}

export default DashboardPage