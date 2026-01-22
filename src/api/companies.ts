import { supabase } from '../lib/supabase'

// =====================================================
// TIPOS
// =====================================================

export interface Company {
  id: string
  name: string
  business_name: string
  ruc?: string
  email: string
  phone?: string
  address?: string
  city?: string
  country: string
  industry?: string
  size?: 'small' | 'medium' | 'large'
  logo_url?: string
  website?: string
  subscription_plan: 'basic' | 'pro' | 'enterprise'
  subscription_status: 'active' | 'suspended' | 'cancelled'
  subscription_start_date: string
  subscription_end_date?: string
  max_employees: number
  is_active: boolean
  created_at: string
  updated_at: string
  created_by?: string
}

export interface CompanyWithStats extends Company {
  total_employees: number
  total_users: number
  total_departments: number
}

export interface CreateCompanyData {
  name: string
  business_name: string
  ruc?: string
  email: string
  phone?: string
  address?: string
  city?: string
  country?: string
  industry?: string
  size?: 'small' | 'medium' | 'large'
  website?: string
  subscription_plan?: 'basic' | 'pro' | 'enterprise'
  max_employees?: number
  // Datos del administrador
  admin_first_name: string
  admin_last_name: string
  admin_email: string
  admin_phone?: string
  admin_password: string
}

export interface UpdateCompanyData {
  name?: string
  business_name?: string
  ruc?: string
  email?: string
  phone?: string
  address?: string
  city?: string
  country?: string
  industry?: string
  size?: 'small' | 'medium' | 'large'
  website?: string
  subscription_plan?: 'basic' | 'pro' | 'enterprise'
  subscription_status?: 'active' | 'suspended' | 'cancelled'
  max_employees?: number
  is_active?: boolean
}

// =====================================================
// FUNCIONES DE API
// =====================================================

/**
 * Obtiene todas las empresas (solo SuperAdmin)
 */
export async function getAllCompanies(): Promise<CompanyWithStats[]> {
  try {
    const { data, error } = await supabase
      .from('companies_with_stats')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('Error fetching companies:', error)
    throw error
  }
}

/**
 * Obtiene una empresa por ID
 */
export async function getCompanyById(companyId: string): Promise<Company | null> {
  try {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .eq('id', companyId)
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error fetching company:', error)
    throw error
  }
}

/**
 * Crea una nueva empresa y su usuario administrador
 */
export async function createCompany(
  companyData: CreateCompanyData,
  createdBy: string
): Promise<Company> {
  try {
    // 1. Crear la empresa
    const { data: company, error: companyError } = await supabase
      .from('companies')
      .insert({
        name: companyData.name,
        business_name: companyData.business_name,
        ruc: companyData.ruc,
        email: companyData.email,
        phone: companyData.phone,
        address: companyData.address,
        city: companyData.city,
        country: companyData.country || 'Ecuador',
        industry: companyData.industry,
        size: companyData.size,
        website: companyData.website,
        subscription_plan: companyData.subscription_plan || 'basic',
        subscription_status: 'active',
        max_employees: companyData.max_employees || 50,
        is_active: true,
        created_by: createdBy
      })
      .select()
      .single()

    if (companyError) throw companyError

    // 2. Crear el usuario administrador
    const { data: user, error: userError } = await supabase
      .from('users')
      .insert({
        username: companyData.admin_email.split('@')[0],
        email: companyData.admin_email,
        password_hash: companyData.admin_password, // En producción, hashear esto
        is_active: true,
        two_factor_enabled: false,
        company_id: company.id
      })
      .select()
      .single()

    if (userError) {
      // Si falla la creación del usuario, eliminar la empresa
      await supabase.from('companies').delete().eq('id', company.id)
      throw userError
    }

    // 3. Obtener el ID del rol AdminRRHH
    const { data: role } = await supabase
      .from('roles')
      .select('id')
      .eq('name', 'AdminRRHH')
      .single()

    // 4. Asignar rol al usuario
    if (role) {
      const { error: roleError } = await supabase
        .from('user_roles')
        .insert({
          user_id: user.id,
          role_id: role.id
        })

      if (roleError) {
        console.error('Error assigning role:', roleError)
      }
    }

    // 5. Crear departamento inicial
    const { data: department } = await supabase
      .from('departments')
      .insert({
        name: 'Administración',
        description: 'Departamento Administrativo',
        company_id: company.id
      })
      .select()
      .single()

    // 6. Crear registro de empleado para el administrador
    const { error: employeeError } = await supabase
      .from('employees')
      .insert({
        user_id: user.id,
        employee_code: `${company.name.substring(0, 3).toUpperCase()}-001`,
        first_name: companyData.admin_first_name,
        last_name: companyData.admin_last_name,
        gender: 'M', // Por defecto, se puede agregar al formulario
        email_personal: companyData.admin_email,
        phone: companyData.admin_phone,
        department_id: department?.id || null,
        hire_date: new Date().toISOString().split('T')[0],
        job_title: 'Administrador del Sistema',
        status: 'active',
        salary: 0,
        company_id: company.id
      })

    if (employeeError) {
      console.error('Error creating employee:', employeeError)
    }

    // 7. Crear tipos de solicitud por defecto para la empresa
    const defaultRequestTypes = [
      {
        code: 'VACATION',
        name: 'Vacaciones',
        description: 'Solicitud de días de vacaciones',
        company_id: company.id
      },
      {
        code: 'SICK',
        name: 'Enfermedad',
        description: 'Permiso por enfermedad',
        company_id: company.id
      },
      {
        code: 'PERSONAL',
        name: 'Permiso Personal',
        description: 'Permiso por asuntos personales',
        company_id: company.id
      },
      {
        code: 'MATERNITY',
        name: 'Maternidad',
        description: 'Licencia de maternidad',
        company_id: company.id
      },
      {
        code: 'PATERNITY',
        name: 'Paternidad',
        description: 'Licencia de paternidad',
        company_id: company.id
      },
      {
        code: 'STUDY',
        name: 'Estudios',
        description: 'Permiso para estudios',
        company_id: company.id
      },
      {
        code: 'BEREAVEMENT',
        name: 'Duelo',
        description: 'Permiso por fallecimiento de familiar',
        company_id: company.id
      }
    ]

    const { error: requestTypesError } = await supabase
      .from('request_types')
      .insert(defaultRequestTypes)

    if (requestTypesError) {
      console.error('Error creating request types:', requestTypesError)
    }

    console.log('✅ Empresa y administrador creados exitosamente')
    return company
  } catch (error) {
    console.error('Error creating company:', error)
    throw error
  }
}

/**
 * Actualiza una empresa existente
 */
export async function updateCompany(
  companyId: string,
  updates: UpdateCompanyData
): Promise<Company> {
  try {
    const { data, error } = await supabase
      .from('companies')
      .update(updates)
      .eq('id', companyId)
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error updating company:', error)
    throw error
  }
}

/**
 * Desactiva una empresa (soft delete)
 */
export async function deactivateCompany(companyId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('companies')
      .update({ is_active: false })
      .eq('id', companyId)

    if (error) throw error
  } catch (error) {
    console.error('Error deactivating company:', error)
    throw error
  }
}

/**
 * Activa una empresa
 */
export async function activateCompany(companyId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('companies')
      .update({ is_active: true })
      .eq('id', companyId)

    if (error) throw error
  } catch (error) {
    console.error('Error activating company:', error)
    throw error
  }
}

/**
 * Elimina una empresa permanentemente (solo si es necesario)
 */
export async function deleteCompany(companyId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('companies')
      .delete()
      .eq('id', companyId)

    if (error) throw error
  } catch (error) {
    console.error('Error deleting company:', error)
    throw error
  }
}

/**
 * Obtiene estadísticas de una empresa específica
 */
export async function getCompanyStats(companyId: string) {
  try {
    // Total de empleados activos
    const { data: employees, error: empError } = await supabase
      .from('employees')
      .select('id', { count: 'exact' })
      .eq('company_id', companyId)
      .eq('status', 'active')

    if (empError) throw empError

    // Total de usuarios activos
    const { data: users, error: userError } = await supabase
      .from('users')
      .select('id', { count: 'exact' })
      .eq('company_id', companyId)
      .eq('is_active', true)

    if (userError) throw userError

    // Total de departamentos
    const { data: departments, error: deptError } = await supabase
      .from('departments')
      .select('id', { count: 'exact' })
      .eq('company_id', companyId)

    if (deptError) throw deptError

    // Asistencias del mes actual
    const now = new Date()
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
    
    const { data: attendances, error: attError } = await supabase
      .from('attendances')
      .select('id', { count: 'exact' })
      .eq('company_id', companyId)
      .gte('timestamp', monthStart)

    if (attError) throw attError

    // Solicitudes pendientes
    const { data: pendingRequests, error: reqError } = await supabase
      .from('requests')
      .select('id', { count: 'exact' })
      .eq('company_id', companyId)
      .eq('status', 'pending')

    if (reqError) throw reqError

    return {
      total_employees: employees?.length || 0,
      total_users: users?.length || 0,
      total_departments: departments?.length || 0,
      attendances_this_month: attendances?.length || 0,
      pending_requests: pendingRequests?.length || 0
    }
  } catch (error) {
    console.error('Error fetching company stats:', error)
    throw error
  }
}

/**
 * Verifica si un RUC ya está registrado
 */
export async function checkRucExists(ruc: string): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from('companies')
      .select('id')
      .eq('ruc', ruc)
      .single()

    if (error && error.code !== 'PGRST116') throw error // PGRST116 = no rows returned
    return !!data
  } catch (error) {
    console.error('Error checking RUC:', error)
    return false
  }
}

/**
 * Busca empresas por nombre o RUC
 */
export async function searchCompanies(query: string): Promise<CompanyWithStats[]> {
  try {
    const { data, error } = await supabase
      .from('companies_with_stats')
      .select('*')
      .or(`name.ilike.%${query}%,business_name.ilike.%${query}%,ruc.ilike.%${query}%`)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('Error searching companies:', error)
    throw error
  }
}

