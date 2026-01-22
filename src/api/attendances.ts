import { supabase } from '../lib/supabase'
import { getCurrentEmployeeShift, isLateBasedOnShift, type Shift } from './shifts'

export type AttendanceType = 'check-in' | 'check-out'
export type AttendanceSource = 'web' | 'mobile' | 'biometric'

export type Attendance = {
  id: string
  employee_id: string
  type: AttendanceType
  timestamp: string
  source: AttendanceSource | null
  latitude: number | null
  longitude: number | null
  note: string | null
  created_by: string | null
  created_at: string
  // Joined data
  employee?: {
    first_name: string
    last_name: string
    email_personal: string
    job_title: string | null
  }
}

export type AttendancePair = {
  date: string
  checkIn: Attendance | null
  checkOut: Attendance | null
  hoursWorked: number | null
  isLate: boolean
  expectedHours: number | null
  shift?: Shift
}

// Registrar entrada (check-in)
export async function checkIn(employeeId: string, userId: string, companyId: string, note?: string): Promise<Attendance> {
  const now = new Date().toISOString()
  const today = new Date().toISOString().split('T')[0]

  // Verificar si ya existe un check-in para hoy
  const { data: existing } = await supabase
    .from('attendances')
    .select('*')
    .eq('employee_id', employeeId)
    .eq('company_id', companyId)
    .eq('type', 'check-in')
    .gte('timestamp', `${today}T00:00:00`)
    .lte('timestamp', `${today}T23:59:59`)
    .maybeSingle()

  if (existing) {
    throw new Error('Ya has registrado tu entrada hoy')
  }

  const { data, error } = await supabase
    .from('attendances')
    .insert({
      employee_id: employeeId,
      type: 'check-in',
      timestamp: now,
      source: 'web',
      note: note || null,
      created_by: userId,
      company_id: companyId,
    })
    .select()
    .single()

  if (error) throw error
  return data as Attendance
}

// Registrar salida (check-out)
export async function checkOut(employeeId: string, userId: string, companyId: string, note?: string): Promise<Attendance> {
  const now = new Date().toISOString()
  const today = new Date().toISOString().split('T')[0]

  // Buscar el check-in de hoy
  const { data: checkInRecord } = await supabase
    .from('attendances')
    .select('*')
    .eq('employee_id', employeeId)
    .eq('company_id', companyId)
    .eq('type', 'check-in')
    .gte('timestamp', `${today}T00:00:00`)
    .lte('timestamp', `${today}T23:59:59`)
    .maybeSingle()

  if (!checkInRecord) {
    throw new Error('No has registrado tu entrada hoy')
  }

  // Verificar si ya existe un check-out
  const { data: existingCheckOut } = await supabase
    .from('attendances')
    .select('*')
    .eq('employee_id', employeeId)
    .eq('company_id', companyId)
    .eq('type', 'check-out')
    .gte('timestamp', `${today}T00:00:00`)
    .lte('timestamp', `${today}T23:59:59`)
    .maybeSingle()

  if (existingCheckOut) {
    throw new Error('Ya has registrado tu salida hoy')
  }

  const { data, error } = await supabase
    .from('attendances')
    .insert({
      employee_id: employeeId,
      type: 'check-out',
      timestamp: now,
      source: 'web',
      note: note || null,
      created_by: userId,
      company_id: companyId,
    })
    .select()
    .single()

  if (error) throw error
  return data as Attendance
}

// Obtener asistencias de un empleado agrupadas por día
export async function getEmployeeAttendances(
  employeeId: string,
  companyId: string,
  startDate?: string,
  endDate?: string
): Promise<AttendancePair[]> {
  let query = supabase
    .from('attendances')
    .select(`
      *,
      employee:employees!attendances_employee_id_fkey (
        first_name,
        last_name,
        email_personal,
        job_title
      )
    `)
    .eq('employee_id', employeeId)
    .eq('company_id', companyId)
    .order('timestamp', { ascending: false })

  if (startDate) {
    query = query.gte('timestamp', `${startDate}T00:00:00`)
  }

  if (endDate) {
    query = query.lte('timestamp', `${endDate}T23:59:59`)
  }

  const { data, error } = await query

  if (error) throw error

  // Obtener el turno del empleado
  const employeeShift = await getCurrentEmployeeShift(employeeId)

  // Agrupar por día
  return groupAttendancesByDay(data as Attendance[], employeeShift?.shift || null)
}

// Obtener todas las asistencias (para administradores)
export async function getAllAttendances(
  companyId: string,
  startDate?: string,
  endDate?: string
): Promise<AttendancePair[]> {
  let query = supabase
    .from('attendances')
    .select(`
      *,
      employee:employees!attendances_employee_id_fkey (
        first_name,
        last_name,
        email_personal,
        job_title
      )
    `)
    .eq('company_id', companyId)
    .order('timestamp', { ascending: false })

  if (startDate) {
    query = query.gte('timestamp', `${startDate}T00:00:00`)
  }

  if (endDate) {
    query = query.lte('timestamp', `${endDate}T23:59:59`)
  }

  const { data, error } = await query

  if (error) throw error

  // Agrupar por empleado y obtener sus turnos
  const attendancesByEmployee = new Map<string, Attendance[]>()
  for (const att of data as Attendance[]) {
    if (!attendancesByEmployee.has(att.employee_id)) {
      attendancesByEmployee.set(att.employee_id, [])
    }
    attendancesByEmployee.get(att.employee_id)!.push(att)
  }

  // Procesar cada empleado con su turno
  const allPairs: AttendancePair[] = []
  for (const [empId, attendances] of attendancesByEmployee.entries()) {
    const employeeShift = await getCurrentEmployeeShift(empId)
    const pairs = groupAttendancesByDay(attendances, employeeShift?.shift || null)
    allPairs.push(...pairs)
  }

  // Ordenar por fecha descendente
  return allPairs.sort((a, b) => b.date.localeCompare(a.date))
}

// Obtener asistencia de hoy de un empleado
export async function getTodayAttendance(employeeId: string, companyId: string): Promise<AttendancePair> {
  const today = new Date().toISOString().split('T')[0]

  const { data, error } = await supabase
    .from('attendances')
    .select(`
      *,
      employee:employees!attendances_employee_id_fkey (
        first_name,
        last_name,
        email_personal,
        job_title
      )
    `)
    .eq('employee_id', employeeId)
    .eq('company_id', companyId)
    .gte('timestamp', `${today}T00:00:00`)
    .lte('timestamp', `${today}T23:59:59`)
    .order('timestamp', { ascending: true })

  if (error && error.code !== 'PGRST116') throw error

  const attendances = (data || []) as Attendance[]
  
  // Obtener el turno del empleado
  const employeeShift = await getCurrentEmployeeShift(employeeId)
  
  const pairs = groupAttendancesByDay(attendances, employeeShift?.shift || null)
  
  return pairs[0] || {
    date: today,
    checkIn: null,
    checkOut: null,
    hoursWorked: null,
    isLate: false,
    expectedHours: employeeShift?.shift ? calcExpectedHours(employeeShift.shift) : 8,
    shift: employeeShift?.shift,
  }
}

// Función auxiliar para agrupar registros por día
function groupAttendancesByDay(attendances: Attendance[], shift: Shift | null): AttendancePair[] {
  const dayMap = new Map<string, AttendancePair>()

  for (const att of attendances) {
    const date = att.timestamp.split('T')[0]
    
    if (!dayMap.has(date)) {
      dayMap.set(date, {
        date,
        checkIn: null,
        checkOut: null,
        hoursWorked: null,
        isLate: false,
        expectedHours: shift ? calcExpectedHours(shift) : 8,
        shift: shift || undefined,
      })
    }

    const pair = dayMap.get(date)!
    
    if (att.type === 'check-in') {
      pair.checkIn = att
    } else if (att.type === 'check-out') {
      pair.checkOut = att
    }
  }

  // Calcular horas trabajadas y determinar si llegó tarde
  const pairs = Array.from(dayMap.values())
  for (const pair of pairs) {
    if (pair.checkIn && pair.checkOut) {
      const checkInTime = new Date(pair.checkIn.timestamp).getTime()
      const checkOutTime = new Date(pair.checkOut.timestamp).getTime()
      pair.hoursWorked = (checkOutTime - checkInTime) / (1000 * 60 * 60)
    }
    
    // Determinar si llegó tarde basándose en el turno asignado
    if (pair.checkIn && shift) {
      pair.isLate = isLateBasedOnShift(new Date(pair.checkIn.timestamp), shift, 15)
    } else if (pair.checkIn) {
      // Si no tiene turno asignado, usar horario estándar de 8:00 AM
      const checkInTime = new Date(pair.checkIn.timestamp)
      const hours = checkInTime.getHours()
      const minutes = checkInTime.getMinutes()
      pair.isLate = hours > 8 || (hours === 8 && minutes > 15)
    }
  }

  // Ordenar por fecha descendente
  return pairs.sort((a, b) => b.date.localeCompare(a.date))
}

// Obtener estadísticas de asistencia
export async function getAttendanceStats(companyId: string, employeeId?: string) {
  const today = new Date()
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    .toISOString()
  const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0)
    .toISOString()

  let query = supabase
    .from('attendances')
    .select('type, timestamp, employee_id')
    .eq('company_id', companyId)
    .gte('timestamp', firstDayOfMonth)
    .lte('timestamp', lastDayOfMonth)

  if (employeeId) {
    query = query.eq('employee_id', employeeId)
  }

  const { data, error } = await query

  if (error) throw error

  // Obtener el turno del empleado si es una consulta individual
  let shift: Shift | null = null
  if (employeeId) {
    const employeeShift = await getCurrentEmployeeShift(employeeId)
    shift = employeeShift?.shift || null
  }

  // Agrupar por día para contar asistencias únicas
  const pairs = groupAttendancesByDay(data as Attendance[], shift)
  
  let present = 0
  let late = 0
  let absent = 0

  for (const pair of pairs) {
    if (pair.checkIn && pair.checkOut) {
      // Usar el flag isLate que ya fue calculado basándose en el turno
      if (pair.isLate) {
        late++
      } else {
        present++
      }
    }
  }

  // Días del mes hasta hoy
  const daysInMonth = Math.min(today.getDate(), pairs.length + 5) // Aproximado
  absent = daysInMonth - (present + late)
  if (absent < 0) absent = 0

  return {
    total: pairs.length,
    present,
    absent,
    late,
    remote: 0, // No diferenciamos remoto en esta estructura
    halfDay: 0,
  }
}

// Calcular horas trabajadas entre dos registros
export function calculateHoursWorked(checkIn: Attendance, checkOut: Attendance): number {
  const checkInTime = new Date(checkIn.timestamp).getTime()
  const checkOutTime = new Date(checkOut.timestamp).getTime()
  return (checkOutTime - checkInTime) / (1000 * 60 * 60)
}

// Calcular horas esperadas según el turno
function calcExpectedHours(shift: Shift): number {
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
