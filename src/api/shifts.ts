import { supabase } from '../lib/supabase'

export type Shift = {
  id: string
  name: string
  description: string | null
  start_time: string // HH:MM:SS
  end_time: string // HH:MM:SS
  is_night_shift: boolean
  created_at: string
  updated_at: string
}

export type EmployeeShift = {
  id: string
  employee_id: string
  shift_id: string
  start_date: string
  end_date: string | null
  // Joined data
  shift?: Shift
  employee?: {
    first_name: string
    last_name: string
    email_personal: string
  }
}

// Obtener turno actual de un empleado
export async function getCurrentEmployeeShift(employeeId: string): Promise<EmployeeShift | null> {
  const today = new Date().toISOString().split('T')[0]

  const { data, error } = await supabase
    .from('employee_shifts')
    .select(`
      *,
      shift:shifts!employee_shifts_shift_id_fkey (
        id,
        name,
        description,
        start_time,
        end_time,
        is_night_shift
      )
    `)
    .eq('employee_id', employeeId)
    .lte('start_date', today)
    .or(`end_date.is.null,end_date.gte.${today}`)
    .order('start_date', { ascending: false })
    .limit(1)
    .single()

  if (error && error.code !== 'PGRST116') {
    console.error('Error getting employee shift:', error)
    return null
  }

  return data as EmployeeShift | null
}

// Obtener todos los turnos disponibles
export async function getAllShifts(): Promise<Shift[]> {
  const { data, error } = await supabase
    .from('shifts')
    .select('*')
    .order('start_time')

  if (error) throw error
  return data as Shift[]
}

// Asignar turno a un empleado
export async function assignShiftToEmployee(
  employeeId: string,
  shiftId: string,
  startDate: string,
  endDate?: string
): Promise<EmployeeShift> {
  // Finalizar turnos anteriores del empleado (poner end_date = hoy)
  const today = new Date().toISOString().split('T')[0]
  await supabase
    .from('employee_shifts')
    .update({ end_date: today })
    .eq('employee_id', employeeId)
    .is('end_date', null)

  // Crear nuevo turno
  const { data, error } = await supabase
    .from('employee_shifts')
    .insert({
      employee_id: employeeId,
      shift_id: shiftId,
      start_date: startDate,
      end_date: endDate || null,
    })
    .select(`
      *,
      shift:shifts!employee_shifts_shift_id_fkey (*)
    `)
    .single()

  if (error) throw error
  return data as EmployeeShift
}

// Calcular si un empleado llegó tarde según su turno
export function isLateBasedOnShift(
  checkInTime: Date,
  shift: Shift,
  toleranceMinutes: number = 15
): boolean {
  const [shiftHour, shiftMinute] = shift.start_time.split(':').map(Number)
  
  const checkInHour = checkInTime.getHours()
  const checkInMinute = checkInTime.getMinutes()
  
  // Convertir todo a minutos para comparar
  const shiftStartMinutes = shiftHour * 60 + shiftMinute
  const checkInMinutes = checkInHour * 60 + checkInMinute
  
  // Calcular diferencia
  const diffMinutes = checkInMinutes - shiftStartMinutes
  
  return diffMinutes > toleranceMinutes
}

// Calcular horas esperadas según el turno
export function calculateExpectedHours(shift: Shift): number {
  const [startHour, startMinute] = shift.start_time.split(':').map(Number)
  const [endHour, endMinute] = shift.end_time.split(':').map(Number)
  
  let startMinutes = startHour * 60 + startMinute
  let endMinutes = endHour * 60 + endMinute
  
  // Si es turno nocturno (cruza medianoche), sumar 24 horas al end_time
  if (shift.is_night_shift && endMinutes < startMinutes) {
    endMinutes += 24 * 60
  }
  
  const totalMinutes = endMinutes - startMinutes
  
  return totalMinutes / 60
}
