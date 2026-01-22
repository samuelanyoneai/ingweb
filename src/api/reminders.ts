import { supabase } from '../lib/supabase'

export type Reminder = {
  id: string
  employee_id: string
  company_id: string
  title: string
  description: string | null
  reminder_date: string
  reminder_time: string | null
  color: string
  is_completed: boolean
  created_at: string
  updated_at: string
}

export type CreateReminderInput = {
  title: string
  description?: string
  reminder_date: string
  reminder_time?: string
  color?: string
}

export type UpdateReminderInput = {
  title?: string
  description?: string
  reminder_date?: string
  reminder_time?: string
  color?: string
  is_completed?: boolean
}

// ====================================
// OBTENER RECORDATORIOS DE UN EMPLEADO
// ====================================
export async function getEmployeeReminders(
  employeeId: string,
  companyId: string
): Promise<Reminder[]> {
  const { data, error } = await supabase
    .from('reminders')
    .select('*')
    .eq('employee_id', employeeId)
    .eq('company_id', companyId)
    .order('reminder_date', { ascending: true })

  if (error) {
    console.error('Error al cargar recordatorios:', error)
    throw error
  }

  return data as Reminder[]
}

// ====================================
// OBTENER RECORDATORIOS DE UN MES ESPECÍFICO
// ====================================
export async function getEmployeeRemindersByMonth(
  employeeId: string,
  companyId: string,
  year: number,
  month: number
): Promise<Reminder[]> {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`
  const endDate = new Date(year, month, 0).toISOString().split('T')[0]

  const { data, error } = await supabase
    .from('reminders')
    .select('*')
    .eq('employee_id', employeeId)
    .eq('company_id', companyId)
    .gte('reminder_date', startDate)
    .lte('reminder_date', endDate)
    .order('reminder_date', { ascending: true })

  if (error) {
    console.error('Error al cargar recordatorios del mes:', error)
    throw error
  }

  return data as Reminder[]
}

// ====================================
// CREAR RECORDATORIO
// ====================================
export async function createReminder(
  employeeId: string,
  companyId: string,
  reminderData: CreateReminderInput
): Promise<Reminder> {
  const { data, error } = await supabase
    .from('reminders')
    .insert({
      employee_id: employeeId,
      company_id: companyId,
      title: reminderData.title,
      description: reminderData.description || null,
      reminder_date: reminderData.reminder_date,
      reminder_time: reminderData.reminder_time || null,
      color: reminderData.color || '#10b981',
      is_completed: false,
    })
    .select()
    .single()

  if (error) {
    console.error('Error al crear recordatorio:', error)
    throw error
  }

  return data as Reminder
}

// ====================================
// ACTUALIZAR RECORDATORIO
// ====================================
export async function updateReminder(
  reminderId: string,
  employeeId: string,
  updates: UpdateReminderInput
): Promise<Reminder> {
  const { data, error } = await supabase
    .from('reminders')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', reminderId)
    .eq('employee_id', employeeId) // Solo el dueño puede actualizar
    .select()
    .single()

  if (error) {
    console.error('Error al actualizar recordatorio:', error)
    throw error
  }

  return data as Reminder
}

// ====================================
// MARCAR RECORDATORIO COMO COMPLETADO
// ====================================
export async function toggleReminderCompletion(
  reminderId: string,
  employeeId: string,
  isCompleted: boolean
): Promise<Reminder> {
  return updateReminder(reminderId, employeeId, { is_completed: isCompleted })
}

// ====================================
// ELIMINAR RECORDATORIO
// ====================================
export async function deleteReminder(
  reminderId: string,
  employeeId: string
): Promise<void> {
  const { error } = await supabase
    .from('reminders')
    .delete()
    .eq('id', reminderId)
    .eq('employee_id', employeeId) // Solo el dueño puede eliminar

  if (error) {
    console.error('Error al eliminar recordatorio:', error)
    throw error
  }
}

// ====================================
// OBTENER RECORDATORIO POR ID
// ====================================
export async function getReminderById(
  reminderId: string,
  employeeId: string
): Promise<Reminder | null> {
  const { data, error } = await supabase
    .from('reminders')
    .select('*')
    .eq('id', reminderId)
    .eq('employee_id', employeeId)
    .single()

  if (error) {
    console.error('Error al cargar recordatorio:', error)
    return null
  }

  return data as Reminder
}
