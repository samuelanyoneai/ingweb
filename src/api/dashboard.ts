import { supabase } from '../lib/supabase'

// =====================================================
// TIPOS
// =====================================================

export interface DashboardStats {
  activeEmployees: {
    total: number
    change: number // porcentaje de cambio vs mes anterior
  }
  projectedRevenue: {
    total: number
    change: number
  }
  teamSatisfaction: {
    percentage: number
    change: number
  }
}

export interface ActivityData {
  day: string
  productivity: number
  capacity: number
}

export interface SystemStatus {
  uptime: number
  recentData: number[]
}

export interface KPIData {
  globalProductivity: {
    value: number
    trend: number
  }
  activeEmployees: {
    value: number
    trend: number
  }
  completedTasks: {
    value: number
    trend: number
  }
  pendingIssues: {
    value: number
    trend: number
  }
}

export interface PerformanceTrend {
  labels: string[]
  data: number[]
}

export interface TaskStatusData {
  completed: number
  inProgress: number
  pending: number
}

export interface DepartmentPerformance {
  labels: string[]
  data: number[]
}

// =====================================================
// FUNCIONES AUXILIARES
// =====================================================

/**
 * Calcula el porcentaje de cambio entre dos valores
 */
function calculateChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0
  return Number((((current - previous) / previous) * 100).toFixed(1))
}

/**
 * Obtiene el rango de fechas para el mes actual y anterior
 */
function getDateRanges() {
  const now = new Date()
  const currentMonth = now.getMonth()
  const currentYear = now.getFullYear()
  
  // Mes actual
  const currentMonthStart = new Date(currentYear, currentMonth, 1)
  const currentMonthEnd = new Date(currentYear, currentMonth + 1, 0)
  
  // Mes anterior
  const previousMonthStart = new Date(currentYear, currentMonth - 1, 1)
  const previousMonthEnd = new Date(currentYear, currentMonth, 0)
  
  return {
    currentMonth: {
      start: currentMonthStart.toISOString().split('T')[0],
      end: currentMonthEnd.toISOString().split('T')[0]
    },
    previousMonth: {
      start: previousMonthStart.toISOString().split('T')[0],
      end: previousMonthEnd.toISOString().split('T')[0]
    }
  }
}

// =====================================================
// FUNCIONES DE API
// =====================================================

/**
 * Obtiene las estadísticas principales del dashboard
 */
export async function getDashboardStats(companyId: string): Promise<DashboardStats> {
  try {
    const dateRanges = getDateRanges()
    
    // 1. EMPLEADOS ACTIVOS
    const { data: currentEmployees } = await supabase
      .from('employees')
      .select('id', { count: 'exact' })
      .eq('status', 'active')
      .eq('company_id', companyId)
    
    const { data: previousEmployees } = await supabase
      .from('employees')
      .select('id', { count: 'exact' })
      .eq('status', 'active')
      .eq('company_id', companyId)
      .lte('hire_date', dateRanges.previousMonth.end)
    
    const currentEmpCount = currentEmployees?.length || 0
    const previousEmpCount = previousEmployees?.length || 0
    const employeeChange = calculateChange(currentEmpCount, previousEmpCount)
    
    // 2. INGRESOS PROYECTADOS (basado en salarios de empleados activos)
    const { data: currentSalaries } = await supabase
      .from('employees')
      .select('salary')
      .eq('status', 'active')
      .eq('company_id', companyId)
      .not('salary', 'is', null)
    
    const currentRevenue = currentSalaries?.reduce((sum, emp) => sum + (emp.salary || 0), 0) || 0
    
    // Ingresos mes anterior (empleados que existían antes)
    const { data: previousSalaries } = await supabase
      .from('employees')
      .select('salary')
      .eq('status', 'active')
      .eq('company_id', companyId)
      .lte('hire_date', dateRanges.previousMonth.end)
      .not('salary', 'is', null)
    
    const previousRevenue = previousSalaries?.reduce((sum, emp) => sum + (emp.salary || 0), 0) || 0
    const revenueChange = calculateChange(currentRevenue, previousRevenue)
    
    // 3. SATISFACCIÓN DEL EQUIPO (basado en asistencias y puntualidad)
    // Calculamos el porcentaje de asistencias a tiempo
    const { data: currentAttendances } = await supabase
      .from('attendances')
      .select('type, timestamp')
      .eq('company_id', companyId)
      .gte('timestamp', dateRanges.currentMonth.start)
      .lte('timestamp', dateRanges.currentMonth.end)
      .eq('type', 'check-in')
    
    const { data: previousAttendances } = await supabase
      .from('attendances')
      .select('type, timestamp')
      .eq('company_id', companyId)
      .gte('timestamp', dateRanges.previousMonth.start)
      .lte('timestamp', dateRanges.previousMonth.end)
      .eq('type', 'check-in')
    
    // Consideramos "a tiempo" si el check-in es antes de las 9:00 AM
    const currentOnTime = currentAttendances?.filter(att => {
      const hour = new Date(att.timestamp).getHours()
      return hour < 9
    }).length || 0
    
    const previousOnTime = previousAttendances?.filter(att => {
      const hour = new Date(att.timestamp).getHours()
      return hour < 9
    }).length || 0
    
    const currentSatisfaction = currentAttendances?.length 
      ? (currentOnTime / currentAttendances.length) * 100 
      : 85
    
    const previousSatisfaction = previousAttendances?.length 
      ? (previousOnTime / previousAttendances.length) * 100 
      : 85
    
    const satisfactionChange = Number((currentSatisfaction - previousSatisfaction).toFixed(1))
    
    return {
      activeEmployees: {
        total: currentEmpCount,
        change: employeeChange
      },
      projectedRevenue: {
        total: currentRevenue,
        change: revenueChange
      },
      teamSatisfaction: {
        percentage: Number(currentSatisfaction.toFixed(1)),
        change: satisfactionChange
      }
    }
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    throw error
  }
}

/**
 * Obtiene los datos de actividad semanal
 */
export async function getWeeklyActivity(companyId: string): Promise<ActivityData[]> {
  try {
    const today = new Date()
    const weekAgo = new Date(today)
    weekAgo.setDate(today.getDate() - 6)
    
    const { data: attendances } = await supabase
      .from('attendances')
      .select('type, timestamp, employee_id')
      .eq('company_id', companyId)
      .gte('timestamp', weekAgo.toISOString())
      .lte('timestamp', today.toISOString())
      .order('timestamp', { ascending: true })
    
    // Obtener total de empleados activos
    const { data: employees } = await supabase
      .from('employees')
      .select('id', { count: 'exact' })
      .eq('company_id', companyId)
      .eq('status', 'active')
    
    const totalEmployees = employees?.length || 1
    
    // Agrupar por día
    const dayLabels = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
    const weekData: ActivityData[] = []
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(weekAgo)
      date.setDate(weekAgo.getDate() + i)
      const dateStr = date.toISOString().split('T')[0]
      
      // Contar check-ins únicos de ese día
      const dayAttendances = attendances?.filter(att => 
        att.timestamp.startsWith(dateStr) && att.type === 'check-in'
      ) || []
      
      const uniqueEmployees = new Set(dayAttendances.map(att => att.employee_id)).size
      const productivity = (uniqueEmployees / totalEmployees) * 100
      const capacity = 100 // Capacidad máxima
      
      weekData.push({
        day: dayLabels[date.getDay() === 0 ? 6 : date.getDay() - 1], // Ajustar para que Lun sea 0
        productivity: Number(productivity.toFixed(1)),
        capacity
      })
    }
    
    return weekData
  } catch (error) {
    console.error('Error fetching weekly activity:', error)
    throw error
  }
}

/**
 * Obtiene el estado del sistema en tiempo real
 */
export async function getSystemStatus(companyId: string): Promise<SystemStatus> {
  try {
    const now = new Date()
    const last7Days = new Date(now)
    last7Days.setDate(now.getDate() - 7)
    
    // Obtener asistencias de los últimos 7 días
    const { data: attendances } = await supabase
      .from('attendances')
      .select('timestamp, type')
      .eq('company_id', companyId)
      .gte('timestamp', last7Days.toISOString())
      .eq('type', 'check-in')
    
    const { data: employees } = await supabase
      .from('employees')
      .select('id', { count: 'exact' })
      .eq('company_id', companyId)
      .eq('status', 'active')
    
    const totalEmployees = employees?.length || 1
    
    // Calcular uptime (porcentaje de días con actividad)
    const recentData: number[] = []
    let activeDays = 0
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now)
      date.setDate(now.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      
      const dayAttendances = attendances?.filter(att => 
        att.timestamp.startsWith(dateStr)
      ).length || 0
      
      const dayRate = (dayAttendances / totalEmployees) * 10 // Escala para el mini-gráfico
      recentData.push(Number(dayRate.toFixed(1)))
      
      if (dayAttendances > 0) activeDays++
    }
    
    const uptime = (activeDays / 7) * 100
    
    return {
      uptime: Number(uptime.toFixed(1)),
      recentData
    }
  } catch (error) {
    console.error('Error fetching system status:', error)
    throw error
  }
}

/**
 * Obtiene los KPIs para la página de Analytics
 */
export async function getAnalyticsKPIs(companyId: string, departmentId?: string): Promise<KPIData> {
  try {
    const dateRanges = getDateRanges()
    
    // Obtener empleados según filtro de departamento
    let employeesQuery = supabase
      .from('employees')
      .select('id')
      .eq('company_id', companyId)
      .eq('status', 'active')
    
    if (departmentId && departmentId !== 'all') {
      employeesQuery = employeesQuery.eq('department_id', departmentId)
    }
    
    const { data: filteredEmployees } = await employeesQuery
    const employeeIds = filteredEmployees?.map(e => e.id) || []
    
    if (employeeIds.length === 0) {
      // Si no hay empleados, retornar valores en 0
      return {
        globalProductivity: { value: 0, trend: 0 },
        activeEmployees: { value: 0, trend: 0 },
        completedTasks: { value: 0, trend: 0 },
        pendingIssues: { value: 0, trend: 0 }
      }
    }
    
    // 1. PRODUCTIVIDAD GLOBAL (filtrada)
    const lastWeek = new Date()
    lastWeek.setDate(lastWeek.getDate() - 6)
    
    const { data: currentAttendances } = await supabase
      .from('attendances')
      .select('employee_id, timestamp')
      .eq('company_id', companyId)
      .in('employee_id', employeeIds)
      .gte('timestamp', lastWeek.toISOString())
      .eq('type', 'check-in')
    
    const avgProductivity = ((currentAttendances?.length || 0) / (employeeIds.length * 7)) * 100
    
    // Calcular productividad semana anterior para el trend
    const lastWeekAgo = new Date()
    lastWeekAgo.setDate(lastWeekAgo.getDate() - 13)
    const midWeek = new Date()
    midWeek.setDate(midWeek.getDate() - 7)

    const { data: prevWeekAttendances } = await supabase
      .from('attendances')
      .select('employee_id, timestamp')
      .eq('company_id', companyId)
      .in('employee_id', employeeIds)
      .gte('timestamp', lastWeekAgo.toISOString())
      .lt('timestamp', midWeek.toISOString())
      .eq('type', 'check-in')
    
    const prevWeekProductivity = ((prevWeekAttendances?.length || 0) / (employeeIds.length * 7)) * 100
    const productivityTrend = calculateChange(avgProductivity, prevWeekProductivity)
    
    // 2. EMPLEADOS ACTIVOS (filtrado)
    const activeEmployeesCount = employeeIds.length
    
    // Calcular empleados activos mes anterior
    let prevEmployeesQuery = supabase
      .from('employees')
      .select('id')
      .eq('company_id', companyId)
      .eq('status', 'active')
      .lte('hire_date', dateRanges.previousMonth.end)
    
    if (departmentId && departmentId !== 'all') {
      prevEmployeesQuery = prevEmployeesQuery.eq('department_id', departmentId)
    }
    
    const { data: prevEmployees } = await prevEmployeesQuery
    const prevEmployeesCount = prevEmployees?.length || 0
    const employeesChange = calculateChange(activeEmployeesCount, prevEmployeesCount)
    
    // 3. TAREAS COMPLETADAS (filtrado por empleados del departamento)
    const { data: currentTasks } = await supabase
      .from('tasks')
      .select('id, assigned_to_employee_id')
      .eq('company_id', companyId)
      .in('assigned_to_employee_id', employeeIds)
      .eq('status', 'Completada')
      .gte('completed_at', dateRanges.currentMonth.start)
    
    const { data: previousTasks } = await supabase
      .from('tasks')
      .select('id, assigned_to_employee_id')
      .eq('company_id', companyId)
      .in('assigned_to_employee_id', employeeIds)
      .eq('status', 'Completada')
      .gte('completed_at', dateRanges.previousMonth.start)
      .lte('completed_at', dateRanges.previousMonth.end)
    
    const currentTasksCount = currentTasks?.length || 0
    const previousTasksCount = previousTasks?.length || 0
    const tasksChange = calculateChange(currentTasksCount, previousTasksCount)
    
    // 4. INCIDENCIAS PENDIENTES (filtrado)
    const { data: currentPending } = await supabase
      .from('requests')
      .select('id, employee_id')
      .eq('company_id', companyId)
      .in('employee_id', employeeIds)
      .eq('status', 'pending')
    
    const { data: previousPending } = await supabase
      .from('requests')
      .select('id, employee_id')
      .eq('company_id', companyId)
      .in('employee_id', employeeIds)
      .eq('status', 'pending')
      .gte('submitted_at', dateRanges.previousMonth.start)
      .lte('submitted_at', dateRanges.previousMonth.end)
    
    const currentPendingCount = currentPending?.length || 0
    const previousPendingCount = previousPending?.length || 0
    const pendingChange = calculateChange(currentPendingCount, previousPendingCount)
    
    return {
      globalProductivity: {
        value: Number(avgProductivity.toFixed(1)),
        trend: productivityTrend
      },
      activeEmployees: {
        value: activeEmployeesCount,
        trend: employeesChange
      },
      completedTasks: {
        value: currentTasksCount,
        trend: tasksChange
      },
      pendingIssues: {
        value: currentPendingCount,
        trend: pendingChange
      }
    }
  } catch (error) {
    console.error('Error fetching analytics KPIs:', error)
    throw error
  }
}

/**
 * Obtiene la tendencia de productividad de los últimos 6 meses
 */
export async function getPerformanceTrend(companyId: string): Promise<PerformanceTrend> {
  try {
    const labels = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun']
    const data: number[] = []
    
    const now = new Date()
    
    for (let i = 5; i >= 0; i--) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthStart = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1).toISOString().split('T')[0]
      const monthEnd = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).toISOString().split('T')[0]
      
      // Obtener asistencias del mes
      const { data: attendances } = await supabase
        .from('attendances')
        .select('employee_id, timestamp')
        .eq('company_id', companyId)
        .gte('timestamp', monthStart)
        .lte('timestamp', monthEnd)
        .eq('type', 'check-in')
      
      const { data: employees } = await supabase
        .from('employees')
        .select('id', { count: 'exact' })
        .eq('company_id', companyId)
        .eq('status', 'active')
        .lte('hire_date', monthEnd)
      
      const totalEmployees = employees?.length || 1
      const daysInMonth = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate()
      const expectedAttendances = totalEmployees * daysInMonth
      
      const actualAttendances = attendances?.length || 0
      const productivity = (actualAttendances / expectedAttendances) * 100
      
      data.push(Number(Math.min(productivity, 100).toFixed(1)))
    }
    
    return { labels, data }
  } catch (error) {
    console.error('Error fetching performance trend:', error)
    throw error
  }
}

/**
 * Obtiene el estado de las tareas
 */
export async function getTaskStatus(companyId: string): Promise<TaskStatusData> {
  try {
    const { data: tasks } = await supabase
      .from('tasks')
      .select('status')
      .eq('company_id', companyId)
    
    const completed = tasks?.filter(t => t.status === 'Completada').length || 0
    const inProgress = tasks?.filter(t => t.status === 'En Progreso' || t.status === 'Iniciada').length || 0
    const pending = tasks?.filter(t => t.status === 'Pendiente').length || 0
    
    const total = completed + inProgress + pending || 1
    
    return {
      completed: Number(((completed / total) * 100).toFixed(0)),
      inProgress: Number(((inProgress / total) * 100).toFixed(0)),
      pending: Number(((pending / total) * 100).toFixed(0))
    }
  } catch (error) {
    console.error('Error fetching task status:', error)
    throw error
  }
}

/**
 * Obtiene el rendimiento por departamento
 */
export async function getDepartmentPerformance(companyId: string, departmentId?: string): Promise<DepartmentPerformance> {
  try {
    // PRIMERO: Obtener solo los departamentos que tienen empleados de esta compañía
    let employeesQuery = supabase
      .from('employees')
      .select('department_id')
      .eq('company_id', companyId)
      .eq('status', 'active')
      .not('department_id', 'is', null) // Solo empleados con departamento asignado
    
    const { data: employeesWithDept } = await employeesQuery
    
    if (!employeesWithDept || employeesWithDept.length === 0) {
      // No hay empleados con departamento en esta compañía
      return {
        labels: [],
        data: []
      }
    }
    
    // Obtener departamentos únicos de los empleados de esta compañía
    const departmentIdsInCompany = [...new Set(employeesWithDept.map(e => e.department_id).filter(Boolean))]
    
    if (departmentIdsInCompany.length === 0) {
      return {
        labels: [],
        data: []
      }
    }
    
    // Ahora sí, obtener info de esos departamentos
    let departmentsQuery = supabase
      .from('departments')
      .select('id, name')
      .in('id', departmentIdsInCompany)
      .order('name')
    
    // Si se especifica un departamento específico, filtrar por ese
    if (departmentId && departmentId !== 'all') {
      departmentsQuery = departmentsQuery.eq('id', departmentId)
    }
    
    const { data: departments } = await departmentsQuery
    
    if (!departments || departments.length === 0) {
      return {
        labels: [],
        data: []
      }
    }
    
    const labels: string[] = []
    const data: number[] = []
    
    for (const dept of departments) {
      // Obtener empleados del departamento DE ESTA COMPAÑÍA
      const { data: employees } = await supabase
        .from('employees')
        .select('id')
        .eq('company_id', companyId)
        .eq('department_id', dept.id)
        .eq('status', 'active')
      
      const employeeIds = employees?.map(e => e.id) || []
      
      if (employeeIds.length === 0) continue
      
      // Obtener asistencias del último mes
      const monthAgo = new Date()
      monthAgo.setMonth(monthAgo.getMonth() - 1)
      
      const { data: attendances } = await supabase
        .from('attendances')
        .select('employee_id')
        .eq('company_id', companyId)
        .in('employee_id', employeeIds)
        .gte('timestamp', monthAgo.toISOString())
        .eq('type', 'check-in')
      
      const expectedAttendances = employeeIds.length * 30 // Aproximadamente 30 días
      const actualAttendances = attendances?.length || 0
      const performance = (actualAttendances / expectedAttendances) * 100
      
      labels.push(dept.name)
      data.push(Number(Math.min(performance, 100).toFixed(0)))
    }
    
    return { labels, data }
  } catch (error) {
    console.error('Error fetching department performance:', error)
    throw error
  }
}

