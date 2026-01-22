import { supabase } from '../lib/supabase'
import { sendCredentialsEmail, sendPasswordResetEmail } from '../lib/email'

export type AuthResponse = {
  token: string
  user: {
    id: string
    email: string
    name: string
    role: 'SuperAdmin' | 'AdminRRHH' | 'Manager' | 'Empleado' | 'Auditor'
    employeeId?: string
    companyId?: string
    companyName?: string
    avatarUrl?: string
  }
}

export async function loginApi(email: string, password: string): Promise<AuthResponse> {
  try {
    // 1. Buscar usuario por email
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id, email, username, password_hash, company_id')
      .eq('email', email)
      .eq('is_active', true)
      .single()

    if (userError || !userData) {
      throw new Error('Credenciales inválidas')
    }

    // 2. En producción, aquí verificarías el password_hash con bcrypt
    // Por ahora, aceptamos cualquier contraseña para testing
    // TODO: Implementar verificación real de contraseña con bcrypt
    console.log('Password validation skipped for testing:', password)

    // 3. Obtener roles del usuario
    const { data: userRoles, error: rolesError } = await supabase
      .from('user_roles')
      .select(`
        role_id,
        roles (
          name,
          description
        )
      `)
      .eq('user_id', userData.id)

    if (rolesError) {
      console.error('Error al obtener roles:', rolesError)
      throw new Error('Error al obtener roles del usuario')
    }

    // 4. Determinar el rol principal (el de mayor nivel)
    let mainRole: 'SuperAdmin' | 'AdminRRHH' | 'Manager' | 'Empleado' | 'Auditor' = 'Empleado'
    
    if (userRoles && userRoles.length > 0) {
      const roleNames = userRoles.map((ur: any) => ur.roles.name)
      
      if (roleNames.includes('SuperAdmin')) mainRole = 'SuperAdmin'
      else if (roleNames.includes('AdminRRHH')) mainRole = 'AdminRRHH'
      else if (roleNames.includes('Manager')) mainRole = 'Manager'
      else if (roleNames.includes('Auditor')) mainRole = 'Auditor'
      else mainRole = 'Empleado'
    }

    // 5. Obtener información del empleado si existe
    const { data: employeeData } = await supabase
      .from('employees')
      .select('id, first_name, last_name, job_title, department_id, profile_picture_url')
      .eq('user_id', userData.id)
      .single()

    // 5.1 Obtener nombre de la empresa
    let companyName = 'Mi Empresa'
    if (userData.company_id) {
      const { data: companyData } = await supabase
        .from('companies')
        .select('name')
        .eq('id', userData.company_id)
        .single()
      
      if (companyData?.name) {
        companyName = companyData.name
      }
    }

    // 6. Actualizar last_login
    await supabase
      .from('users')
      .update({ last_login: new Date().toISOString() })
      .eq('id', userData.id)

    // 7. Generar un token simple (en producción usarías JWT real)
    const token = `${userData.id}-${Date.now()}`

    return {
      token,
      user: {
        id: userData.id,
        email: userData.email,
        name: employeeData ? `${employeeData.first_name} ${employeeData.last_name}` : userData.username,
        role: mainRole,
        employeeId: employeeData?.id || undefined,
        companyId: userData.company_id || undefined,
        companyName: companyName,
        avatarUrl: employeeData?.profile_picture_url || undefined,
      },
    }
  } catch (error: any) {
    console.error('Login error:', error)
    throw new Error(error.message || 'Error al iniciar sesión')
  }
}

// Función auxiliar para obtener el employeeId desde el userId
export async function getEmployeeIdFromUserId(userId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from('employees')
    .select('id')
    .eq('user_id', userId)
    .single()

  if (error || !data) return null
  return data.id
}

// Función para obtener información completa del empleado
export async function getEmployeeInfo(employeeId: string) {
  const { data, error } = await supabase
    .from('employees')
    .select(`
      *,
      user:users!employees_user_id_fkey (
        email,
        full_name,
        is_active
      )
    `)
    .eq('id', employeeId)
    .single()

  if (error) throw error
  return data
}

// ============================================
// RECUPERAR CONTRASEÑA
// ============================================
export async function resetPasswordApi(email: string): Promise<{ success: boolean; message: string }> {
  try {
    // 1. Buscar usuario por email
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id, email, username')
      .eq('email', email)
      .eq('is_active', true)
      .single()

    if (userError || !userData) {
      throw new Error('No se encontró una cuenta activa con ese correo electrónico')
    }

    // 2. Obtener información del empleado para el nombre
    const { data: employeeData } = await supabase
      .from('employees')
      .select('first_name, last_name, email_personal')
      .eq('user_id', userData.id)
      .single()

    // 3. Generar nueva contraseña
    const newPassword = generateRandomPassword(12)

    // 4. Actualizar la contraseña en la base de datos
    const { error: updateError } = await supabase
      .from('users')
      .update({ password_hash: newPassword })
      .eq('id', userData.id)

    if (updateError) {
      throw new Error('Error al actualizar la contraseña')
    }

    // 5. Enviar email con la nueva contraseña
    const recipientEmail = employeeData?.email_personal || email
    const recipientName = employeeData 
      ? `${employeeData.first_name} ${employeeData.last_name}` 
      : userData.username

    await sendPasswordResetEmail(recipientEmail, recipientName, email, newPassword)

    return {
      success: true,
      message: `Se ha enviado una nueva contraseña al correo ${recipientEmail}`
    }
  } catch (error: any) {
    console.error('Password reset error:', error)
    throw new Error(error.message || 'Error al restablecer la contraseña')
  }
}

// Validar si un usuario puede aprobar solicitudes
// Basado en el nombre del rol (ya que no existe campo can_approve_requests)
export async function canApproveRequests(userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('user_roles')
    .select(`
      roles (
        name
      )
    `)
    .eq('user_id', userId)

  if (error || !data || data.length === 0) return false

  // Roles que pueden aprobar: SuperAdmin, AdminRRHH, Manager
  const approverRoles = ['SuperAdmin', 'AdminRRHH', 'Manager']
  return data.some((ur: any) => approverRoles.includes(ur.roles?.name))
}

// ============================================
// AGREGAR EMPLEADOS (Solo para Admins)
// ============================================

export type AddEmployeeInput = {
  firstName: string
  lastName: string
  idNumber: string // Cédula
  personalEmail: string // Email personal donde llegará la info
  phone?: string
  departmentId?: string
  roleId?: string // Rol a asignar (opcional, por defecto "Empleado")
  shiftId?: string // Turno de trabajo (opcional, por defecto "Turno Estándar")
}

export type AddEmployeeResponse = {
  employee: {
    id: string
    fullName: string
    corporateEmail: string
    employeeCode: string
  }
  credentials: {
    email: string
    password: string
  }
}

// Generar contraseña aleatoria segura
function generateRandomPassword(length: number = 12): string {
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const lowercase = 'abcdefghijklmnopqrstuvwxyz'
  const numbers = '0123456789'
  const symbols = '!@#$%&*'
  const allChars = uppercase + lowercase + numbers + symbols
  
  let password = ''
  // Asegurar al menos un carácter de cada tipo
  password += uppercase[Math.floor(Math.random() * uppercase.length)]
  password += lowercase[Math.floor(Math.random() * lowercase.length)]
  password += numbers[Math.floor(Math.random() * numbers.length)]
  password += symbols[Math.floor(Math.random() * symbols.length)]
  
  // Completar el resto
  for (let i = password.length; i < length; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)]
  }
  
  // Mezclar los caracteres
  return password.split('').sort(() => Math.random() - 0.5).join('')
}

// Generar correo corporativo único
async function generateCorporateEmail(firstName: string, lastName: string): Promise<string> {
  // Normalizar nombres (quitar acentos, convertir a minúsculas)
  const normalize = (str: string) => 
    str.normalize('NFD')
       .replace(/[\u0300-\u036f]/g, '')
       .toLowerCase()
       .replace(/\s+/g, '')
  
  const normalizedFirstName = normalize(firstName)
  const normalizedLastName = normalize(lastName)
  
  // Generar base del email: primera letra nombre + primera letra segundo nombre (si existe) + apellido
  const nameParts = normalizedFirstName.split(' ')
  const firstInitial = nameParts[0]?.charAt(0) || ''
  const secondInitial = nameParts[1]?.charAt(0) || ''
  
  const lastNamePart = normalizedLastName.split(' ')[0] || ''
  
  const baseEmail = `${firstInitial}${secondInitial}${lastNamePart}@punto.com`
  
  // Verificar si el email ya existe
  const { data: existingUser } = await supabase
    .from('users')
    .select('email')
    .eq('email', baseEmail)
    .single()
  
  if (!existingUser) {
    return baseEmail
  }
  
  // Si ya existe, buscar un número disponible
  let counter = 1
  let emailWithNumber = `${firstInitial}${secondInitial}${lastNamePart}${counter}@punto.com`
  
  while (counter < 100) {
    const { data } = await supabase
      .from('users')
      .select('email')
      .eq('email', emailWithNumber)
      .single()
    
    if (!data) {
      return emailWithNumber
    }
    
    counter++
    emailWithNumber = `${firstInitial}${secondInitial}${lastNamePart}${counter}@punto.com`
  }
  
  // Si llegamos aquí, usar timestamp
  return `${firstInitial}${secondInitial}${lastNamePart}${Date.now()}@punto.com`
}

// Función principal para agregar empleado
export async function addEmployeeApi(input: AddEmployeeInput, companyId?: string): Promise<AddEmployeeResponse> {
  try {
    // 1. Generar correo corporativo único
    const corporateEmail = await generateCorporateEmail(input.firstName, input.lastName)
    
    // 2. Generar contraseña aleatoria
    const randomPassword = generateRandomPassword(12)
    
    // 3. Generar username a partir del email
    const username = corporateEmail.split('@')[0]
    
    // 4. Crear el usuario en la tabla users
    const { data: newUser, error: userError } = await supabase
      .from('users')
      .insert({
        email: corporateEmail,
        username: username,
        password_hash: randomPassword, // TODO: En producción, hashear con bcrypt
        is_active: true,
        two_factor_enabled: false,
        company_id: companyId || null,
      })
      .select()
      .single()
    
    if (userError || !newUser) {
      throw new Error('Error al crear el usuario: ' + userError?.message)
    }
    
    // 5. Crear el registro de empleado
    const employeeCode = `EMP-${Date.now().toString().slice(-6)}`
    
    const { data: newEmployee, error: employeeError } = await supabase
      .from('employees')
      .insert({
        user_id: newUser.id,
        employee_code: employeeCode,
        first_name: input.firstName,
        last_name: input.lastName,
        email_personal: input.personalEmail,
        phone: input.phone || null,
        department_id: input.departmentId || null,
        hire_date: new Date().toISOString().split('T')[0],
        status: 'active',
        job_title: 'Empleado',
        company_id: companyId || null,
      })
      .select()
      .single()
    
    if (employeeError) {
      // Rollback: eliminar el usuario si falla
      await supabase.from('users').delete().eq('id', newUser.id)
      throw new Error('Error al crear el perfil de empleado: ' + employeeError.message)
    }
    
    // 6. Asignar rol (usa el roleId proporcionado o "Empleado" por defecto)
    let roleIdToAssign = input.roleId
    
    if (!roleIdToAssign) {
      const { data: defaultRole } = await supabase
        .from('roles')
        .select('id')
        .eq('name', 'Empleado')
        .single()
      
      roleIdToAssign = defaultRole?.id
    }

    if (roleIdToAssign) {
      await supabase
        .from('user_roles')
        .insert({
          user_id: newUser.id,
          role_id: roleIdToAssign,
        })
    }
    
    // 7. Asignar turno al empleado (usa el shiftId proporcionado o "Turno Estándar" por defecto)
    let shiftIdToAssign = input.shiftId
    
    if (!shiftIdToAssign) {
      const { data: defaultShift } = await supabase
        .from('shifts')
        .select('id')
        .eq('name', 'Turno Estándar')
        .single()
      
      shiftIdToAssign = defaultShift?.id
    }

    if (shiftIdToAssign) {
      await supabase
        .from('employee_shifts')
        .insert({
          employee_id: newEmployee.id,
          shift_id: shiftIdToAssign,
          start_date: new Date().toISOString().split('T')[0],
        })
    }
    
    // 8. Enviar email con las credenciales al correo personal
    await sendCredentialsEmail(
      input.personalEmail,
      `${input.firstName} ${input.lastName}`,
      corporateEmail,
      randomPassword
    )
    
    return {
      employee: {
        id: newEmployee.id,
        fullName: `${input.firstName} ${input.lastName}`,
        corporateEmail: corporateEmail,
        employeeCode: employeeCode,
      },
      credentials: {
        email: corporateEmail,
        password: randomPassword,
      },
    }
  } catch (error: any) {
    console.error('Add employee error:', error)
    throw new Error(error.message || 'Error al agregar empleado')
  }
}

