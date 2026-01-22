import { supabase } from '../lib/supabase'

export type Employee = {
  id: string
  user_id: string | null
  employee_code: string
  first_name: string
  last_name: string
  email_personal: string
  phone: string | null
  department_id: string | null
  hire_date: string
  job_title: string | null
  status: string
  profile_picture_url: string | null
  bio: string | null
  created_at: string
  company_id: string | null
  // Joined data
  user?: {
    email: string
    username: string
    is_active: boolean
  }
  department?: {
    name: string
  }
  company?: {
    name: string
  }
}

export type EmployeeForTable = {
  id: string
  name: string
  role: string
  email: string
  status: string
  phone: string | null
  department: string | null
  employeeCode: string
  hireDate: string
}

// Obtener todos los empleados (filtrado por empresa)
export async function getAllEmployees(companyId: string): Promise<Employee[]> {
  const { data, error } = await supabase
    .from('employees')
    .select(`
      *,
      user:users!employees_user_id_fkey (
        email,
        username,
        is_active
      ),
      department:departments!employees_department_id_fkey (
        name
      )
    `)
    .eq('company_id', companyId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error al cargar empleados:', error)
    throw error
  }

  return data as Employee[]
}

// Obtener empleado por ID
export async function getEmployeeById(employeeId: string, companyId?: string): Promise<Employee | null> {
  let query = supabase
    .from('employees')
    .select(`
      *,
      user:users!employees_user_id_fkey (
        email,
        username,
        is_active
      ),
      department:departments!employees_department_id_fkey (
        name
      )
    `)
    .eq('id', employeeId)

  // Si se proporciona companyId, filtrar por él
  if (companyId) {
    query = query.eq('company_id', companyId)
  }

  const { data, error } = await query.single()

  if (error) {
    console.error('Error al cargar empleado:', error)
    return null
  }

  return data as Employee
}

// Obtener empleado por user_id
export async function getEmployeeByUserId(userId: string): Promise<Employee | null> {
  const { data, error } = await supabase
    .from('employees')
    .select(`
      *,
      user:users!employees_user_id_fkey (
        email,
        username,
        is_active
      ),
      department:departments!employees_department_id_fkey (
        name
      )
    `)
    .eq('user_id', userId)
    .single()

  if (error) {
    console.error('Error al cargar empleado por user_id:', error)
    return null
  }

  return data as Employee
}

// Transformar empleados para la tabla
export function transformEmployeesForTable(employees: Employee[]): EmployeeForTable[] {
  return employees.map(emp => ({
    id: emp.id,
    name: `${emp.first_name} ${emp.last_name}`,
    role: emp.job_title || 'Empleado',
    email: emp.user?.email || emp.email_personal,
    status: mapStatus(emp.status),
    phone: emp.phone,
    department: emp.department?.name || 'Sin departamento',
    employeeCode: emp.employee_code,
    hireDate: emp.hire_date,
  }))
}

// Mapear status de BD a etiquetas en español
function mapStatus(status: string): string {
  const statusMap: Record<string, string> = {
    'active': 'Activo',
    'inactive': 'Inactivo',
    'on_leave': 'De licencia',
    'terminated': 'Terminado',
  }
  return statusMap[status] || status
}

// Buscar empleados por texto
export async function searchEmployees(searchTerm: string, companyId: string): Promise<Employee[]> {
  const normalizedSearch = searchTerm.toLowerCase().trim()

  if (!normalizedSearch) {
    return getAllEmployees(companyId)
  }

  const { data, error } = await supabase
    .from('employees')
    .select(`
      *,
      user:users!employees_user_id_fkey (
        email,
        username,
        is_active
      ),
      department:departments!employees_department_id_fkey (
        name
      )
    `)
    .eq('company_id', companyId)
    .or(`first_name.ilike.%${normalizedSearch}%,last_name.ilike.%${normalizedSearch}%,employee_code.ilike.%${normalizedSearch}%,email_personal.ilike.%${normalizedSearch}%`)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error al buscar empleados:', error)
    throw error
  }

  return data as Employee[]
}

// Tipo para actualizar empleado completo (incluye datos de usuario)
export type UpdateEmployeeInput = {
  firstName?: string
  lastName?: string
  phone?: string
  departmentId?: string | null
  jobTitle?: string
  status?: string
  roleId?: string // Para actualizar el rol del usuario
  shiftId?: string // Para actualizar el turno del empleado
}

// Actualizar empleado (incluye datos del usuario y rol)
export async function updateEmployeeComplete(
  employeeId: string,
  updates: UpdateEmployeeInput,
  companyId?: string
): Promise<Employee> {
  try {
    // 1. Obtener el empleado actual con su user_id
    let query = supabase
      .from('employees')
      .select('user_id')
      .eq('id', employeeId)

    if (companyId) {
      query = query.eq('company_id', companyId)
    }

    const { data: currentEmployee, error: fetchError } = await query.single()

    if (fetchError || !currentEmployee) {
      throw new Error('Empleado no encontrado')
    }

    // 2. Actualizar datos del empleado
    const employeeUpdates: any = {}
    if (updates.firstName) employeeUpdates.first_name = updates.firstName
    if (updates.lastName) employeeUpdates.last_name = updates.lastName
    if (updates.phone !== undefined) employeeUpdates.phone = updates.phone
    if (updates.departmentId !== undefined) employeeUpdates.department_id = updates.departmentId
    if (updates.jobTitle) employeeUpdates.job_title = updates.jobTitle
    if (updates.status) employeeUpdates.status = updates.status

    let updateQuery = supabase
      .from('employees')
      .update(employeeUpdates)
      .eq('id', employeeId)

    if (companyId) {
      updateQuery = updateQuery.eq('company_id', companyId)
    }

    const { error: updateError } = await updateQuery

    if (updateError) {
      throw updateError
    }

    // 3. Si hay cambio de rol, actualizar user_roles
    if (updates.roleId && currentEmployee.user_id) {
      // Eliminar roles anteriores
      await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', currentEmployee.user_id)

      // Asignar nuevo rol
      await supabase
        .from('user_roles')
        .insert({
          user_id: currentEmployee.user_id,
          role_id: updates.roleId,
        })
    }

    // 4. Si hay cambio de turno, actualizar employee_shifts
    if (updates.shiftId) {
      // Cerrar el turno anterior (establecer end_date)
      await supabase
        .from('employee_shifts')
        .update({ end_date: new Date().toISOString().split('T')[0] })
        .eq('employee_id', employeeId)
        .is('end_date', null)

      // Crear nuevo registro de turno
      await supabase
        .from('employee_shifts')
        .insert({
          employee_id: employeeId,
          shift_id: updates.shiftId,
          start_date: new Date().toISOString().split('T')[0],
        })
    }

    // 5. Obtener empleado actualizado
    const { data: updatedEmployee, error: selectError } = await supabase
      .from('employees')
      .select(`
        *,
        user:users!employees_user_id_fkey (
          email,
          username,
          is_active
        ),
        department:departments!employees_department_id_fkey (
          name
        )
      `)
      .eq('id', employeeId)
      .single()

    if (selectError || !updatedEmployee) {
      throw selectError || new Error('Error al obtener empleado actualizado')
    }

    return updatedEmployee as Employee
  } catch (error) {
    console.error('Error al actualizar empleado:', error)
    throw error
  }
}

// Actualizar empleado (versión simple, solo datos básicos)
export async function updateEmployee(
  employeeId: string,
  updates: Partial<Omit<Employee, 'id' | 'created_at' | 'updated_at' | 'user' | 'department'>>
): Promise<Employee> {
  const { data, error } = await supabase
    .from('employees')
    .update(updates)
    .eq('id', employeeId)
    .select(`
      *,
      user:users!employees_user_id_fkey (
        email,
        username,
        is_active
      ),
      department:departments!employees_department_id_fkey (
        name
      )
    `)
    .single()

  if (error) {
    console.error('Error al actualizar empleado:', error)
    throw error
  }

  return data as Employee
}

// Desactivar empleado (cambiar status)
export async function deactivateEmployee(employeeId: string, companyId?: string): Promise<void> {
  let query = supabase
    .from('employees')
    .update({ status: 'inactive' })
    .eq('id', employeeId)

  if (companyId) {
    query = query.eq('company_id', companyId)
  }

  const { error } = await query

  if (error) {
    console.error('Error al desactivar empleado:', error)
    throw error
  }
}

// Activar empleado
export async function activateEmployee(employeeId: string, companyId?: string): Promise<void> {
  let query = supabase
    .from('employees')
    .update({ status: 'active' })
    .eq('id', employeeId)

  if (companyId) {
    query = query.eq('company_id', companyId)
  }

  const { error } = await query

  if (error) {
    console.error('Error al activar empleado:', error)
    throw error
  }
}

// Eliminar empleado completamente (también elimina el usuario asociado)
export async function deleteEmployee(employeeId: string, companyId?: string): Promise<void> {
  try {
    // 1. Obtener el empleado con su user_id
    let query = supabase
      .from('employees')
      .select('user_id')
      .eq('id', employeeId)

    if (companyId) {
      query = query.eq('company_id', companyId)
    }

    const { data: employee, error: fetchError } = await query.single()

    if (fetchError) {
      throw fetchError
    }

    // 2. Eliminar relaciones (user_roles, attendances, requests, etc.)
    if (employee?.user_id) {
      // Eliminar roles del usuario
      await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', employee.user_id)
    }

    // 3. Eliminar el empleado (esto también debería eliminar relaciones por CASCADE)
    let deleteQuery = supabase
      .from('employees')
      .delete()
      .eq('id', employeeId)

    if (companyId) {
      deleteQuery = deleteQuery.eq('company_id', companyId)
    }

    const { error: deleteEmployeeError } = await deleteQuery

    if (deleteEmployeeError) {
      throw deleteEmployeeError
    }

    // 4. Eliminar el usuario
    if (employee?.user_id) {
      const { error: deleteUserError } = await supabase
        .from('users')
        .delete()
        .eq('id', employee.user_id)

      if (deleteUserError) {
        console.warn('Error al eliminar usuario:', deleteUserError)
        // No lanzamos error aquí porque el empleado ya fue eliminado
      }
    }

    console.log('✅ Empleado eliminado correctamente')
  } catch (error) {
    console.error('Error al eliminar empleado:', error)
    throw error
  }
}

// Obtener el rol actual de un empleado
export async function getEmployeeRole(employeeId: string): Promise<string | null> {
  try {
    const { data: employee } = await supabase
      .from('employees')
      .select('user_id')
      .eq('id', employeeId)
      .single()

    if (!employee?.user_id) return null

    const { data: userRole } = await supabase
      .from('user_roles')
      .select(`
        role_id,
        roles (
          name
        )
      `)
      .eq('user_id', employee.user_id)
      .single()

    return userRole?.role_id || null
  } catch (error) {
    console.error('Error al obtener rol del empleado:', error)
    return null
  }
}

// ============================================
// ACTUALIZAR PERFIL PERSONAL
// ============================================

export type UpdateMyProfileInput = {
  phone?: string
  bio?: string
  profilePictureUrl?: string
}

// Actualizar el perfil personal del empleado autenticado
export async function updateMyProfile(
  employeeId: string,
  updates: UpdateMyProfileInput
): Promise<Employee> {
  try {
    const updateData: any = {}
    
    if (updates.phone !== undefined) updateData.phone = updates.phone
    if (updates.bio !== undefined) updateData.bio = updates.bio
    if (updates.profilePictureUrl !== undefined) updateData.profile_picture_url = updates.profilePictureUrl

    const { data, error } = await supabase
      .from('employees')
      .update(updateData)
      .eq('id', employeeId)
      .select(`
        *,
        user:users!employees_user_id_fkey (
          email,
          username,
          is_active
        ),
        department:departments!employees_department_id_fkey (
          name
        ),
        company:companies!employees_company_id_fkey (
          name
        )
      `)
      .single()

    if (error) {
      console.error('Error al actualizar perfil:', error)
      throw error
    }

    return data as Employee
  } catch (error) {
    console.error('Error en updateMyProfile:', error)
    throw error
  }
}

// Subir foto de perfil a Supabase Storage
export async function uploadProfilePicture(file: File, employeeId: string): Promise<string> {
  try {
    // Generar nombre único para el archivo
    const fileExt = file.name.split('.').pop()
    const fileName = `${employeeId}-${Date.now()}.${fileExt}`
    const filePath = `profile-pictures/${fileName}`

    // Subir archivo a Supabase Storage
    const { data, error } = await supabase.storage
      .from('avatars') // Nombre del bucket (debe existir en Supabase)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true
      })

    if (error) {
      console.error('Error al subir imagen:', error)
      throw error
    }

    // Obtener URL pública
    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath)

    return publicUrl
  } catch (error) {
    console.error('Error en uploadProfilePicture:', error)
    throw error
  }
}

// Obtener perfil completo del empleado con toda la información
export async function getMyCompleteProfile(employeeId: string): Promise<Employee> {
  try {
    const { data, error } = await supabase
      .from('employees')
      .select(`
        *,
        user:users!employees_user_id_fkey (
          email,
          username,
          is_active
        ),
        department:departments!employees_department_id_fkey (
          name
        ),
        company:companies!employees_company_id_fkey (
          name
        )
      `)
      .eq('id', employeeId)
      .single()

    if (error) {
      console.error('Error al cargar perfil completo:', error)
      throw error
    }

    return data as Employee
  } catch (error) {
    console.error('Error en getMyCompleteProfile:', error)
    throw error
  }
}

