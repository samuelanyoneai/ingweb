import { create } from 'zustand'
import * as tasksApi from '../api/tasks'

// Tipos definidos para las tareas y sus estados
export type TaskStatus = 'Pendiente' | 'Iniciada' | 'En Progreso' | 'Completada' | 'Cancelada'
export type Priority = 'Alta' | 'Media' | 'Baja'

// Tipo simplificado para la UI (mantener compatibilidad)
export type Task = {
  id: string
  title: string
  description?: string
  assignee?: string // Nombre del empleado asignado
  assignedToEmployeeId?: string // ID del empleado asignado
  status: TaskStatus
  priority?: Priority
  date?: string // Due date (fecha límite)
  createdAt?: string // Fecha de creación
  estHours?: string
  actualHours?: string
}

// Estado global de tareas usando Zustand
type TasksState = {
  tasks: Task[]
  isLoading: boolean
  error: string | null
  loadTasks: (companyId: string) => Promise<void>
  addTask: (companyId: string, task: Omit<Task, 'id' | 'status'>, userId?: string) => Promise<void>
  updateTask: (taskId: string, updates: Partial<Task>, companyId?: string) => Promise<void>
  deleteTask: (id: string, companyId?: string) => Promise<void>
  updateStatus: (id: string, status: TaskStatus, companyId?: string) => Promise<void>
  loadSample: () => void
}

// Convertir tarea de API a formato de UI
const convertApiTaskToUITask = (apiTask: tasksApi.Task): Task => {
  return {
    id: apiTask.id,
    title: apiTask.title,
    description: apiTask.description || undefined,
    assignee: apiTask.assignee_name || undefined,
    assignedToEmployeeId: apiTask.assigned_to_employee_id || undefined,
    status: apiTask.status,
    priority: apiTask.priority,
    date: apiTask.due_date || undefined,
    createdAt: apiTask.created_at || undefined,
    estHours: apiTask.estimated_hours ? `${apiTask.estimated_hours}h` : undefined,
    actualHours: apiTask.actual_hours ? `${apiTask.actual_hours}h` : undefined,
  }
}

// Convertir tarea de UI a formato de API
const convertUITaskToApiTask = (uiTask: Partial<Task>): tasksApi.UpdateTaskInput => {
  const apiTask: tasksApi.UpdateTaskInput = {}
  
  if (uiTask.title) apiTask.title = uiTask.title
  if (uiTask.description !== undefined) apiTask.description = uiTask.description
  if (uiTask.assignee !== undefined) apiTask.assignee_name = uiTask.assignee
  if (uiTask.assignedToEmployeeId !== undefined) apiTask.assigned_to_employee_id = uiTask.assignedToEmployeeId
  if (uiTask.status) apiTask.status = uiTask.status
  if (uiTask.priority) apiTask.priority = uiTask.priority
  if (uiTask.date !== undefined) apiTask.due_date = uiTask.date
  if (uiTask.estHours) {
    const hours = parseFloat(uiTask.estHours.replace(/[^\d.]/g, ''))
    if (!isNaN(hours)) apiTask.estimated_hours = hours
  }
  if (uiTask.actualHours) {
    const hours = parseFloat(uiTask.actualHours.replace(/[^\d.]/g, ''))
    if (!isNaN(hours)) apiTask.actual_hours = hours
  }
  
  return apiTask
}

const STORAGE_KEY = 'punto-tasks'

// Mantener compatibilidad con localStorage para fallback
const persist = (tasks: Task[]) => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)) } catch (e) {}
}

export const useTasksStore = create<TasksState>((set, get) => ({
  tasks: [],
  isLoading: false,
  error: null,
  
  // Cargar tareas desde la base de datos
  loadTasks: async (companyId: string) => {
    try {
      set({ isLoading: true, error: null })
      const apiTasks = await tasksApi.getAllTasks(companyId)
      const uiTasks = apiTasks.map(convertApiTaskToUITask)
      persist(uiTasks)
      set({ tasks: uiTasks, isLoading: false })
    } catch (error: any) {
      console.error('Error al cargar tareas:', error)
      set({ error: error.message || 'Error al cargar tareas', isLoading: false })
    }
  },

  // Agrega una nueva tarea
  addTask: async (companyId: string, taskData: Omit<Task, 'id' | 'status'>, userId?: string) => {
    try {
      set({ isLoading: true, error: null })
      
      console.log('📝 Creando tarea con datos:', taskData)
      console.log('🏢 Company ID:', companyId)
      console.log('👤 User ID:', userId)
      
      const createData: tasksApi.CreateTaskInput = {
        title: taskData.title,
        description: taskData.description,
        assignee_name: taskData.assignee,
        assigned_to_employee_id: taskData.assignedToEmployeeId,
        priority: taskData.priority || 'Media',
        due_date: taskData.date,
        estimated_hours: taskData.estHours ? parseFloat(taskData.estHours.replace(/[^\d.]/g, '')) : undefined,
      }
      
      console.log('📤 Datos para API:', createData)
      
      const newApiTask = await tasksApi.createTask(companyId, createData, userId)
      const newUiTask = convertApiTaskToUITask(newApiTask)
      
      const updatedTasks = [...get().tasks, newUiTask]
      persist(updatedTasks)
      set({ tasks: updatedTasks, isLoading: false })
      
      console.log('✅ Tarea creada exitosamente:', newUiTask)
    } catch (error: any) {
      console.error('❌ Error detallado al crear tarea:', {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
        error: error
      })
      set({ error: error.message || 'Error al crear tarea', isLoading: false })
      throw error
    }
  },

  // Actualiza una tarea existente
  updateTask: async (taskId: string, updates: Partial<Task>, companyId?: string) => {
    try {
      set({ isLoading: true, error: null })
      
      const apiUpdates = convertUITaskToApiTask(updates)
      const updatedApiTask = await tasksApi.updateTask(taskId, apiUpdates, companyId)
      const updatedUiTask = convertApiTaskToUITask(updatedApiTask)
      
      const updatedTasks = get().tasks.map((t) => t.id === taskId ? updatedUiTask : t)
      persist(updatedTasks)
      set({ tasks: updatedTasks, isLoading: false })
    } catch (error: any) {
      console.error('Error al actualizar tarea:', error)
      set({ error: error.message || 'Error al actualizar tarea', isLoading: false })
      throw error
    }
  },

  // Elimina una tarea por ID
  deleteTask: async (id: string, companyId?: string) => {
    try {
      set({ isLoading: true, error: null })
      await tasksApi.deleteTask(id, companyId)
      
      const updatedTasks = get().tasks.filter((t) => t.id !== id)
      persist(updatedTasks)
      set({ tasks: updatedTasks, isLoading: false })
    } catch (error: any) {
      console.error('Error al eliminar tarea:', error)
      set({ error: error.message || 'Error al eliminar tarea', isLoading: false })
      throw error
    }
  },

  // Actualiza solo el estado de una tarea (Drag & Drop)
  updateStatus: async (id: string, status: TaskStatus, companyId?: string) => {
    try {
      const updatedApiTask = await tasksApi.updateTaskStatus(id, status, companyId)
      const updatedUiTask = convertApiTaskToUITask(updatedApiTask)
      
      const updatedTasks = get().tasks.map((t) => t.id === id ? updatedUiTask : t)
      persist(updatedTasks)
      set({ tasks: updatedTasks })
    } catch (error: any) {
      console.error('Error al actualizar estado de tarea:', error)
      set({ error: error.message || 'Error al actualizar estado' })
      throw error
    }
  },

  // Carga datos de prueba (solo para desarrollo)
  loadSample: () => {
    const samples: Task[] = [
      { id: '1', title: 'Revisar inventario de almacén', description: 'Realizar conteo físico del inventario y actualizar sistema', assignee: 'Juan Pablo Salinas', status: 'En Progreso', priority: 'Alta', date: '2024-01-14', estHours: '2h' },
      { id: '2', title: 'Preparar informe mensual de ventas', description: 'Compilar datos de ventas del mes y generar reporte ejecutivo', assignee: 'Samuel Reyes', status: 'Pendiente', priority: 'Alta', date: '2024-01-15', estHours: '3h' },
      { id: '3', title: 'Actualizar base de datos de clientes', description: 'Verificar y actualizar información de contacto de clientes', assignee: 'Camilo Velepucha', status: 'Completada', priority: 'Media', date: '2024-01-13', estHours: '2h' },
    ]
    persist(samples)
    set({ tasks: samples })
  }
}))

export default useTasksStore
