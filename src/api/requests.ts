import { supabase } from '../lib/supabase'

export type RequestStatus = 'pending' | 'approved' | 'rejected'

export type Request = {
  id: string
  employee_id: string
  request_type_id: string
  start_date: string
  end_date: string
  days: number | null
  reason: string | null
  status: RequestStatus
  submitted_at: string | null
  resolved_at: string | null
  resolved_by: string | null
  attachment_url: string | null
  created_at: string
  updated_at: string
  // Joined data
  employee?: {
    first_name: string
    last_name: string
    email_personal: string
    job_title: string | null
  }
  request_type?: {
    code: string
    name: string
    description: string | null
  }
  resolver?: {
    first_name: string
    last_name: string
    email_personal: string
  }
}

export type RequestType = {
  id: string
  code: string
  name: string
  description: string | null
}

export type RequestInput = {
  employee_id: string
  request_type_id: string
  start_date: string
  end_date: string
  reason?: string
  attachment_url?: string
}

// =====================================================
// CONFIGURACIÓN DE DOCUMENTOS POR TIPO DE SOLICITUD
// =====================================================
export type DocumentRequirement = {
  required: boolean
  conditional?: boolean
  label: string
  acceptedTypes: string[]
  description: string
}

export const DOCUMENT_REQUIREMENTS: Record<string, DocumentRequirement> = {
  // Capacitación / Estudios
  STUDY: {
    required: true,
    label: 'Documento de Capacitación',
    acceptedTypes: ['Certificado de asistencia o aprobación', 'Constancia de inscripción', 'Invitación oficial / programa del curso'],
    description: 'Sirve como respaldo para justificar ausencias laborales o registro de formación.',
  },
  TRAINING: {
    required: true,
    label: 'Documento de Capacitación',
    acceptedTypes: ['Certificado de asistencia o aprobación', 'Constancia de inscripción', 'Invitación oficial / programa del curso'],
    description: 'Sirve como respaldo para justificar ausencias laborales o registro de formación.',
  },
  // Enfermedad
  SICK: {
    required: true,
    label: 'Certificado Médico',
    acceptedTypes: ['Certificado médico oficial', 'Reposo médico emitido por institución autorizada'],
    description: 'Es un requisito legal y administrativo para justificar inasistencias.',
  },
  // Otro
  OTHER: {
    required: false,
    conditional: true,
    label: 'Documento Justificativo',
    acceptedTypes: ['Declaración simple firmada', 'Citación oficial (judicial, administrativa)', 'Documento justificativo adicional'],
    description: 'Depende de la naturaleza del motivo; el sistema puede solicitar documento según el caso.',
  },
  // Personal - No requiere documento
  PERSONAL: {
    required: false,
    label: '',
    acceptedTypes: [],
    description: 'Corresponde a asuntos privados que no requieren respaldo documental.',
  },
  // Vacaciones - No requiere documento
  VACATION: {
    required: false,
    label: '',
    acceptedTypes: [],
    description: 'Las vacaciones se validan mediante saldo y aprobación, no por documentos externos.',
  },
}

// Obtener requisito de documento para un tipo de solicitud
export function getDocumentRequirement(requestTypeCode: string): DocumentRequirement {
  return DOCUMENT_REQUIREMENTS[requestTypeCode.toUpperCase()] || {
    required: false,
    conditional: true,
    label: 'Documento de soporte',
    acceptedTypes: ['Documento justificativo'],
    description: 'Documento opcional de respaldo.',
  }
}

// =====================================================
// SUBIR DOCUMENTO
// =====================================================
export async function uploadRequestDocument(
  file: File,
  employeeId: string,
  requestTypeCode: string
): Promise<string> {
  const fileExt = file.name.split('.').pop()
  const timestamp = Date.now()
  const fileName = `${employeeId}/${requestTypeCode.toLowerCase()}-${timestamp}.${fileExt}`
  
  const { data, error } = await supabase.storage
    .from('request-documents')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    })

  if (error) {
    console.error('Error uploading document:', error)
    throw new Error('Error al subir el documento. Intenta de nuevo.')
  }

  // Obtener URL pública
  const { data: urlData } = supabase.storage
    .from('request-documents')
    .getPublicUrl(data.path)

  return urlData.publicUrl
}

// Obtener tipos de solicitud
export async function getRequestTypes(companyId: string): Promise<RequestType[]> {
  const { data, error } = await supabase
    .from('request_types')
    .select('*')
    .eq('company_id', companyId)
    .order('name')

  if (error) throw error
  return data as RequestType[]
}

// Crear solicitud de permiso
export async function createRequest(request: RequestInput, companyId: string): Promise<Request> {
  // Calcular días entre fechas
  const start = new Date(request.start_date)
  const end = new Date(request.end_date)
  const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1

  const { data, error } = await supabase
    .from('requests')
    .insert({
      ...request,
      days,
      status: 'pending',
      submitted_at: new Date().toISOString(),
      company_id: companyId,
    })
    .select(`
      *,
      employee:employees!employee_id (
        first_name,
        last_name,
        email_personal,
        job_title
      ),
      request_type:request_types (
        code,
        name,
        description
      )
    `)
    .single()

  if (error) throw error
  return data as Request
}

// Obtener solicitudes de un empleado
export async function getEmployeeRequests(employeeId: string, companyId: string): Promise<Request[]> {
  const { data, error } = await supabase
    .from('requests')
    .select(`
      *,
      employee:employees!employee_id (
        first_name,
        last_name,
        email_personal,
        job_title
      ),
      request_type:request_types (
        code,
        name,
        description
      )
    `)
    .eq('employee_id', employeeId)
    .eq('company_id', companyId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data as Request[]
}

// Obtener todas las solicitudes (para administradores)
export async function getAllRequests(companyId: string, status?: RequestStatus): Promise<Request[]> {
  let query = supabase
    .from('requests')
    .select(`
      *,
      employee:employees!employee_id (
        first_name,
        last_name,
        email_personal,
        job_title
      ),
      request_type:request_types (
        code,
        name,
        description
      )
    `)
    .eq('company_id', companyId)
    .order('created_at', { ascending: false })

  if (status) {
    query = query.eq('status', status)
  }

  const { data, error } = await query

  if (error) throw error
  return data as Request[]
}

// Aprobar solicitud
// resolverId debe ser el ID del empleado que aprueba
export async function approveRequest(
  requestId: string,
  resolverUserId: string,
  companyId: string
): Promise<Request> {
  // Primero obtener el employeeId del resolverId
  const { data: resolverEmployee } = await supabase
    .from('employees')
    .select('id')
    .eq('user_id', resolverUserId)
    .eq('company_id', companyId)
    .single()

  const { data, error } = await supabase
    .from('requests')
    .update({
      status: 'approved',
      resolved_by: resolverEmployee?.id || null,
      resolved_at: new Date().toISOString(),
    })
    .eq('id', requestId)
    .eq('company_id', companyId)
    .select(`
      *,
      employee:employees!employee_id (
        first_name,
        last_name,
        email_personal,
        job_title
      ),
      request_type:request_types (
        code,
        name,
        description
      )
    `)
    .single()

  if (error) throw error
  return data as Request
}

// Rechazar solicitud
// resolverUserId debe ser el ID del empleado que rechaza
export async function rejectRequest(
  requestId: string,
  resolverUserId: string,
  companyId: string,
  _reason?: string // Guardado en note si es necesario
): Promise<Request> {
  // Primero obtener el employeeId del resolverId
  const { data: resolverEmployee } = await supabase
    .from('employees')
    .select('id')
    .eq('user_id', resolverUserId)
    .eq('company_id', companyId)
    .single()

  const { data, error } = await supabase
    .from('requests')
    .update({
      status: 'rejected',
      resolved_by: resolverEmployee?.id || null,
      resolved_at: new Date().toISOString(),
    })
    .eq('id', requestId)
    .eq('company_id', companyId)
    .select(`
      *,
      employee:employees!employee_id (
        first_name,
        last_name,
        email_personal,
        job_title
      ),
      request_type:request_types (
        code,
        name,
        description
      )
    `)
    .single()

  if (error) throw error
  return data as Request
}

// Obtener estadísticas de solicitudes
export async function getRequestStats(companyId: string, employeeId?: string) {
  let query = supabase.from('requests').select('status').eq('company_id', companyId)

  if (employeeId) {
    query = query.eq('employee_id', employeeId)
  }

  const { data, error } = await query

  if (error) throw error

  const stats = {
    total: data.length,
    pending: data.filter((r) => r.status === 'pending').length,
    approved: data.filter((r) => r.status === 'approved').length,
    rejected: data.filter((r) => r.status === 'rejected').length,
  }

  return stats
}

// Eliminar solicitud (solo si está pendiente)
export async function deleteRequest(requestId: string, companyId: string): Promise<void> {
  const { error} = await supabase
    .from('requests')
    .delete()
    .eq('id', requestId)
    .eq('company_id', companyId)
    .eq('status', 'pending')

  if (error) throw error
}

