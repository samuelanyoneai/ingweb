import { create } from 'zustand'
import { 
  getDashboardStats, 
  getWeeklyActivity, 
  getSystemStatus,
  getAnalyticsKPIs,
  getPerformanceTrend,
  getTaskStatus,
  getDepartmentPerformance,
  type DashboardStats,
  type ActivityData,
  type SystemStatus,
  type KPIData,
  type PerformanceTrend,
  type TaskStatusData,
  type DepartmentPerformance
} from '../api/dashboard'

interface DashboardStore {
  // Estado
  dashboardStats: DashboardStats | null
  weeklyActivity: ActivityData[]
  systemStatus: SystemStatus | null
  analyticsKPIs: KPIData | null
  performanceTrend: PerformanceTrend | null
  taskStatus: TaskStatusData | null
  departmentPerformance: DepartmentPerformance | null
  loading: boolean
  error: string | null
  
  // Acciones
  loadDashboardStats: (companyId: string) => Promise<void>
  loadWeeklyActivity: (companyId: string) => Promise<void>
  loadSystemStatus: (companyId: string) => Promise<void>
  loadAnalyticsKPIs: (companyId: string, departmentId?: string) => Promise<void>
  loadPerformanceTrend: (companyId: string) => Promise<void>
  loadTaskStatus: (companyId: string) => Promise<void>
  loadDepartmentPerformance: (companyId: string, departmentId?: string) => Promise<void>
  loadAllDashboardData: (companyId: string) => Promise<void>
  loadAllAnalyticsData: (companyId: string, departmentId?: string) => Promise<void>
  clearError: () => void
}

export const useDashboardStore = create<DashboardStore>((set) => ({
  // Estado inicial
  dashboardStats: null,
  weeklyActivity: [],
  systemStatus: null,
  analyticsKPIs: null,
  performanceTrend: null,
  taskStatus: null,
  departmentPerformance: null,
  loading: false,
  error: null,
  
  // Cargar estadísticas del dashboard
  loadDashboardStats: async (companyId: string) => {
    try {
      set({ loading: true, error: null })
      const data = await getDashboardStats(companyId)
      set({ dashboardStats: data, loading: false })
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Error al cargar estadísticas',
        loading: false 
      })
    }
  },
  
  // Cargar actividad semanal
  loadWeeklyActivity: async (companyId: string) => {
    try {
      set({ loading: true, error: null })
      const data = await getWeeklyActivity(companyId)
      set({ weeklyActivity: data, loading: false })
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Error al cargar actividad semanal',
        loading: false 
      })
    }
  },
  
  // Cargar estado del sistema
  loadSystemStatus: async (companyId: string) => {
    try {
      set({ loading: true, error: null })
      const data = await getSystemStatus(companyId)
      set({ systemStatus: data, loading: false })
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Error al cargar estado del sistema',
        loading: false 
      })
    }
  },
  
  // Cargar KPIs de analytics
  loadAnalyticsKPIs: async (companyId: string, departmentId?: string) => {
    try {
      set({ loading: true, error: null })
      const data = await getAnalyticsKPIs(companyId, departmentId)
      set({ analyticsKPIs: data, loading: false })
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Error al cargar KPIs',
        loading: false 
      })
    }
  },
  
  // Cargar tendencia de performance
  loadPerformanceTrend: async (companyId: string) => {
    try {
      set({ loading: true, error: null })
      const data = await getPerformanceTrend(companyId)
      set({ performanceTrend: data, loading: false })
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Error al cargar tendencia',
        loading: false 
      })
    }
  },
  
  // Cargar estado de tareas
  loadTaskStatus: async (companyId: string) => {
    try {
      set({ loading: true, error: null })
      const data = await getTaskStatus(companyId)
      set({ taskStatus: data, loading: false })
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Error al cargar estado de tareas',
        loading: false 
      })
    }
  },
  
  // Cargar rendimiento por departamento
  loadDepartmentPerformance: async (companyId: string, departmentId?: string) => {
    try {
      set({ loading: true, error: null })
      const data = await getDepartmentPerformance(companyId, departmentId)
      set({ departmentPerformance: data, loading: false })
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Error al cargar rendimiento de departamentos',
        loading: false 
      })
    }
  },
  
  // Cargar todos los datos del dashboard (para DashboardPage)
  loadAllDashboardData: async (companyId: string) => {
    try {
      set({ loading: true, error: null })
      
      const [stats, activity, status] = await Promise.all([
        getDashboardStats(companyId),
        getWeeklyActivity(companyId),
        getSystemStatus(companyId)
      ])
      
      set({ 
        dashboardStats: stats,
        weeklyActivity: activity,
        systemStatus: status,
        loading: false 
      })
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Error al cargar datos del dashboard',
        loading: false 
      })
    }
  },
  
  // Cargar todos los datos de analytics (para AnalyticsPage)
  loadAllAnalyticsData: async (companyId: string, departmentId?: string) => {
    try {
      set({ loading: true, error: null })
      
      const [kpis, trend, tasks, departments] = await Promise.all([
        getAnalyticsKPIs(companyId, departmentId),
        getPerformanceTrend(companyId),
        getTaskStatus(companyId),
        getDepartmentPerformance(companyId, departmentId)
      ])
      
      set({ 
        analyticsKPIs: kpis,
        performanceTrend: trend,
        taskStatus: tasks,
        departmentPerformance: departments,
        loading: false 
      })
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Error al cargar datos de analytics',
        loading: false 
      })
    }
  },
  
  // Limpiar error
  clearError: () => set({ error: null })
}))

export default useDashboardStore

