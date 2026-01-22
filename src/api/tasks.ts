import { supabase } from '../lib/supabase'

export type TaskStatus = 'Pendiente' | 'Iniciada' | 'En Progreso' | 'Completada' | 'Cancelada'
export type TaskPriority = 'Alta' | 'Media' | 'Baja'

export type TaskAttachment = {
  id: string
  task_id: string
  file_url: string
  file_name: string
  file_size: number | null
  file_type: string | null
  uploaded_by_employee_id: string | null
  uploaded_by_name: string | null
  comment: string | null
  created_at: string
}

export type Task = {
  id: string
  company_id: string
  title: string
  description: string | null
  assigned_to_employee_id: string | null
  assignee_name: string | null
  status: TaskStatus
  priority: TaskPriority
  due_date: string | null
  estimated_hours: number | null
  actual_hours: number | null
  created_by_user_id: string | null
  created_at: string
  updated_at: string
  completed_at: string | null
  attachments?: TaskAttachment[]
}

export type CreateTaskInput = {
  title: string
  description?: string
  assigned_to_employee_id?: string
  assignee_name?: string
  status?: TaskStatus
  priority?: TaskPriority
  due_date?: string
  estimated_hours?: number
}

export type UpdateTaskInput = {
  title?: string
  description?: string
  assigned_to_employee_id?: string
  assignee_name?: string
  status?: TaskStatus
  priority?: TaskPriority
  due_date?: string
  estimated_hours?: number
  actual_hours?: number
}

// ====================================
// OBTENER TODAS LAS TAREAS DE UNA EMPRESA
// ====================================
export async function getAllTasks(companyId: string): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('company_id', companyId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error al cargar tareas:', error)
    throw error
  }

  return data as Task[]
}

// ====================================
// OBTENER TAREAS ASIGNADAS A UN EMPLEADO
// ====================================
export async function getTasksByEmployee(
  companyId: string,
  employeeId: string
): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('company_id', companyId)
    .eq('assigned_to_employee_id', employeeId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error al cargar tareas del empleado:', error)
    throw error
  }

  return data as Task[]
}

// ====================================
// OBTENER UNA TAREA POR ID
// ====================================
export async function getTaskById(
  taskId: string,
  companyId?: string
): Promise<Task | null> {
  let query = supabase
    .from('tasks')
    .select('*')
    .eq('id', taskId)

  if (companyId) {
    query = query.eq('company_id', companyId)
  }

  const { data, error } = await query.single()

  if (error) {
    console.error('Error al cargar tarea:', error)
    return null
  }

  return data as Task
}

// ====================================
// CREAR UNA NUEVA TAREA
// ====================================
export async function createTask(
  companyId: string,
  taskData: CreateTaskInput,
  createdByUserId?: string
): Promise<Task> {
  const { data, error } = await supabase
    .from('tasks')
    .insert({
      company_id: companyId,
      title: taskData.title,
      description: taskData.description || null,
      assigned_to_employee_id: taskData.assigned_to_employee_id || null,
      assignee_name: taskData.assignee_name || null,
      status: taskData.status || 'Pendiente',
      priority: taskData.priority || 'Media',
      due_date: taskData.due_date || null,
      estimated_hours: taskData.estimated_hours || null,
      created_by_user_id: createdByUserId || null,
    })
    .select()
    .single()

  if (error) {
    console.error('Error al crear tarea:', error)
    throw error
  }

  return data as Task
}

// ====================================
// ACTUALIZAR UNA TAREA
// ====================================
export async function updateTask(
  taskId: string,
  updates: UpdateTaskInput,
  companyId?: string
): Promise<Task> {
  let query = supabase
    .from('tasks')
    .update(updates)
    .eq('id', taskId)

  if (companyId) {
    query = query.eq('company_id', companyId)
  }

  const { data, error } = await query.select().single()

  if (error) {
    console.error('Error al actualizar tarea:', error)
    throw error
  }

  return data as Task
}

// ====================================
// ACTUALIZAR SOLO EL ESTADO DE UNA TAREA
// ====================================
export async function updateTaskStatus(
  taskId: string,
  status: TaskStatus,
  companyId?: string
): Promise<Task> {
  return updateTask(taskId, { status }, companyId)
}

// ====================================
// ELIMINAR UNA TAREA
// ====================================
export async function deleteTask(
  taskId: string,
  companyId?: string
): Promise<void> {
  let query = supabase
    .from('tasks')
    .delete()
    .eq('id', taskId)

  if (companyId) {
    query = query.eq('company_id', companyId)
  }

  const { error } = await query

  if (error) {
    console.error('Error al eliminar tarea:', error)
    throw error
  }
}

// ====================================
// BUSCAR TAREAS
// ====================================
export async function searchTasks(
  searchTerm: string,
  companyId: string
): Promise<Task[]> {
  const normalizedSearch = searchTerm.toLowerCase().trim()

  if (!normalizedSearch) {
    return getAllTasks(companyId)
  }

  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('company_id', companyId)
    .or(`title.ilike.%${normalizedSearch}%,description.ilike.%${normalizedSearch}%,assignee_name.ilike.%${normalizedSearch}%`)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error al buscar tareas:', error)
    throw error
  }

  return data as Task[]
}

// ====================================
// FILTRAR TAREAS POR ESTADO
// ====================================
export async function getTasksByStatus(
  companyId: string,
  status: TaskStatus
): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('company_id', companyId)
    .eq('status', status)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error al filtrar tareas por estado:', error)
    throw error
  }

  return data as Task[]
}

// ====================================
// FILTRAR TAREAS POR PRIORIDAD
// ====================================
export async function getTasksByPriority(
  companyId: string,
  priority: TaskPriority
): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('company_id', companyId)
    .eq('priority', priority)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error al filtrar tareas por prioridad:', error)
    throw error
  }

  return data as Task[]
}

// ====================================
// ESTADÍSTICAS DE TAREAS
// ====================================
export async function getTaskStats(companyId: string): Promise<{
  total: number
  pendientes: number
  enProgreso: number
  completadas: number
  canceladas: number
}> {
  const tasks = await getAllTasks(companyId)

  return {
    total: tasks.length,
    pendientes: tasks.filter(t => t.status === 'Pendiente').length,
    enProgreso: tasks.filter(t => t.status === 'Iniciada' || t.status === 'En Progreso').length,
    completadas: tasks.filter(t => t.status === 'Completada').length,
    canceladas: tasks.filter(t => t.status === 'Cancelada').length,
  }
}

// ====================================
// GESTIÓN DE ARCHIVOS ADJUNTOS DE TAREAS
// ====================================

/**
 * Sube un archivo de avance para una tarea
 */
export async function uploadTaskAttachment(
  file: File,
  taskId: string,
  employeeId: string,
  employeeName: string,
  comment?: string
): Promise<TaskAttachment> {
  try {
    // 1. Subir archivo a Supabase Storage
    const fileExt = file.name.split('.').pop()
    const timestamp = Date.now()
    const fileName = `task-${taskId}-${timestamp}.${fileExt}`
    const filePath = `task-attachments/${fileName}`

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('employee-documents')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      })

    if (uploadError) {
      console.error('Error al subir archivo:', uploadError)
      throw new Error(`Error al subir archivo: ${uploadError.message}`)
    }

    // 2. Obtener URL pública del archivo
    const { data: urlData } = supabase.storage
      .from('employee-documents')
      .getPublicUrl(filePath)

    // 3. Crear registro en la base de datos
    const { data, error } = await supabase
      .from('task_attachments')
      .insert({
        task_id: taskId,
        file_url: urlData.publicUrl,
        file_name: file.name,
        file_size: file.size,
        file_type: file.type,
        uploaded_by_employee_id: employeeId,
        uploaded_by_name: employeeName,
        comment: comment || null
      })
      .select()
      .single()

    if (error) {
      console.error('Error al guardar registro del archivo:', error)
      throw new Error(`Error al guardar registro: ${error.message}`)
    }

    return data as TaskAttachment
  } catch (error: any) {
    console.error('Error completo al subir archivo de tarea:', error)
    throw error
  }
}

/**
 * Obtiene todos los archivos adjuntos de una tarea
 */
export async function getTaskAttachments(taskId: string): Promise<TaskAttachment[]> {
  const { data, error } = await supabase
    .from('task_attachments')
    .select('*')
    .eq('task_id', taskId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error al cargar archivos de tarea:', error)
    throw error
  }

  return data as TaskAttachment[]
}

/**
 * Elimina un archivo adjunto de una tarea
 */
export async function deleteTaskAttachment(attachmentId: string): Promise<void> {
  // 1. Obtener información del archivo para eliminarlo del storage
  const { data: attachment } = await supabase
    .from('task_attachments')
    .select('file_url')
    .eq('id', attachmentId)
    .single()

  // 2. Eliminar registro de la base de datos
  const { error } = await supabase
    .from('task_attachments')
    .delete()
    .eq('id', attachmentId)

  if (error) {
    console.error('Error al eliminar archivo:', error)
    throw error
  }

  // 3. Opcionalmente, eliminar archivo del storage
  // (puedes omitir esto si quieres mantener los archivos)
  if (attachment?.file_url) {
    const filePath = attachment.file_url.split('/task-attachments/')[1]
    if (filePath) {
      await supabase.storage
        .from('employee-documents')
        .remove([`task-attachments/${filePath}`])
    }
  }
}

