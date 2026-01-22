import { useState, useEffect } from 'react'
import { X, AlertCircle, CheckCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { updateEmployeeComplete, getEmployeeById, getEmployeeRole, type UpdateEmployeeInput } from '../../api/employees'
import { useAppStore } from '../../store/appStore'

type Department = {
  id: string
  name: string
}

type Role = {
  id: string
  name: string
  description: string | null
}

type Shift = {
  id: string
  name: string
  start_time: string
  end_time: string
  description: string | null
}

type EditEmployeeModalProps = {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  employeeId: string
}

const EditEmployeeModal = ({ isOpen, onClose, onSuccess, employeeId }: EditEmployeeModalProps) => {
  const { user } = useAppStore()
  const [loading, setLoading] = useState(false)
  const [loadingData, setLoadingData] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [departments, setDepartments] = useState<Department[]>([])
  const [roles, setRoles] = useState<Role[]>([])
  const [shifts, setShifts] = useState<Shift[]>([])

  // Form states
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [roleId, setRoleId] = useState('')
  const [shiftId, setShiftId] = useState('')
  const [status, setStatus] = useState('active')

  useEffect(() => {
    if (isOpen && employeeId) {
      loadData()
    }
  }, [isOpen, employeeId])

  const loadData = async () => {
    if (!user?.companyId) {
      setError('No se encontró información de la empresa')
      return
    }

    try {
      setLoadingData(true)
      setError(null)

      // Cargar datos del empleado
      const employee = await getEmployeeById(employeeId, user.companyId)
      if (employee) {
        setFirstName(employee.first_name)
        setLastName(employee.last_name)
        setPhone(employee.phone || '')
        setDepartmentId(employee.department_id || '')
        setJobTitle(employee.job_title || '')
        setStatus(employee.status)
      }

      // Cargar rol actual
      const currentRoleId = await getEmployeeRole(employeeId)
      if (currentRoleId) {
        setRoleId(currentRoleId)
      }

      // Cargar turno actual
      const currentShiftId = await getEmployeeShiftId(employeeId)
      if (currentShiftId) {
        setShiftId(currentShiftId)
      }

      // Cargar departamentos, roles y turnos
      await Promise.all([loadDepartments(), loadRoles(), loadShifts()])
    } catch (err: any) {
      setError('Error al cargar datos del empleado')
      console.error(err)
    } finally {
      setLoadingData(false)
    }
  }

  const loadDepartments = async () => {
    try {
      const { data, error } = await supabase
        .from('departments')
        .select('id, name')
        .order('name')
      
      if (error) throw error
      setDepartments(data || [])
      console.log('✅ Departamentos cargados:', data?.length || 0)
    } catch (err) {
      console.error('Error al cargar departamentos:', err)
    }
  }

  const loadRoles = async () => {
    try {
      const { data, error } = await supabase
        .from('roles')
        .select('id, name, description')
        .order('name')
      
      if (error) throw error
      setRoles(data || [])
    } catch (err) {
      console.error('Error al cargar roles:', err)
    }
  }

  const loadShifts = async () => {
    try {
      const { data, error } = await supabase
        .from('shifts')
        .select('id, name, start_time, end_time, description')
        .order('start_time')
      
      if (error) throw error
      setShifts(data || [])
    } catch (err) {
      console.error('Error al cargar turnos:', err)
    }
  }

  const getEmployeeShiftId = async (empId: string): Promise<string | null> => {
    const { data, error } = await supabase
      .from('employee_shifts')
      .select('shift_id')
      .eq('employee_id', empId)
      .order('start_date', { ascending: false })
      .limit(1)
      .single()
    
    if (error || !data) return null
    return data.shift_id
  }

  // Formatear hora para mostrar (HH:MM)
  const formatTime = (time: string) => {
    if (!time) return ''
    return time.substring(0, 5)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    if (!firstName.trim() || !lastName.trim()) {
      setError('El nombre y apellido son obligatorios')
      return
    }

    // Validar teléfono si está presente (10 dígitos)
    if (phone.trim() && phone.trim().length !== 10) {
      setError('El número de teléfono debe tener exactamente 10 dígitos')
      return
    }

    // Validar que teléfono sea solo números si está presente
    if (phone.trim() && !/^\d+$/.test(phone.trim())) {
      setError('El número de teléfono debe contener solo dígitos')
      return
    }

    if (!user?.companyId) {
      setError('No se encontró información de la empresa')
      return
    }

    setLoading(true)
    try {
      const updates: UpdateEmployeeInput = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim() || undefined,
        departmentId: departmentId || null,
        jobTitle: jobTitle.trim() || undefined,
        status: status,
        roleId: roleId || undefined,
        shiftId: shiftId || undefined,
      }

      await updateEmployeeComplete(employeeId, updates, user.companyId)
      setSuccess(true)
      
      setTimeout(() => {
        onSuccess()
        onClose()
      }, 2000)
    } catch (err: any) {
      setError(err?.message || 'Error al actualizar empleado')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-xl shadow-xl w-full max-w-2xl p-6 md:p-8">
          
          {/* Header */}
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                Editar Empleado
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Actualiza la información del empleado
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          {/* Loading State */}
          {loadingData && (
            <div className="py-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
              <p className="mt-4 text-gray-600">Cargando datos...</p>
            </div>
          )}

          {/* Success Message */}
          {success && !loadingData && (
            <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center">
                <CheckCircle className="text-green-600 mr-3" size={20} />
                <div className="flex-1">
                  <h3 className="font-semibold text-green-800">
                    ¡Empleado actualizado exitosamente!
                  </h3>
                  <p className="text-sm text-green-700 mt-1">
                    Los cambios se han guardado correctamente
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && !loadingData && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start">
              <AlertCircle className="text-red-600 mt-0.5 mr-3 flex-shrink-0" size={20} />
              <div className="flex-1">
                <p className="text-sm text-red-800">{error}</p>
              </div>
              <button
                onClick={() => setError(null)}
                className="text-red-400 hover:text-red-600"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {/* Form */}
          {!loadingData && !success && (
            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* Nombre y Apellido */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre(s) *
                  </label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-gray-900 placeholder:text-gray-400"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Apellido(s) *
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-gray-900 placeholder:text-gray-400"
                  />
                </div>
              </div>

              {/* Teléfono y Cargo */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0999999999"
                    maxLength={10}
                    pattern="\d{10}"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-gray-900 placeholder:text-gray-400"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Debe tener exactamente 10 dígitos (ej: 0999999999)
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cargo/Puesto
                  </label>
                  <input
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="Ej: Desarrollador"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-gray-900 placeholder:text-gray-400"
                  />
                </div>
              </div>

              {/* Departamento y Rol */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Departamento (Opcional)
                  </label>
                  <select
                    value={departmentId}
                    onChange={(e) => setDepartmentId(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-gray-900"
                  >
                    <option value="">Sin departamento asignado</option>
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Puede modificarse cuando sea necesario
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rol
                  </label>
                  <select
                    value={roleId}
                    onChange={(e) => setRoleId(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-gray-900"
                  >
                    <option value="">Seleccionar rol...</option>
                    {roles.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Horario de Trabajo */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Horario de Trabajo
                </label>
                <select
                  value={shiftId}
                  onChange={(e) => setShiftId(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-gray-900"
                >
                  <option value="">Seleccionar horario...</option>
                  {shifts.map((shift) => (
                    <option key={shift.id} value={shift.id}>
                      {shift.name} ({formatTime(shift.start_time)} - {formatTime(shift.end_time)})
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Define la hora de entrada y salida del empleado
                </p>
              </div>

              {/* Estado */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Estado
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-gray-900"
                >
                  <option value="active">Activo</option>
                  <option value="inactive">Inactivo</option>
                  <option value="on_leave">De Licencia</option>
                </select>
              </div>

              {/* Buttons */}
              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={loading}
                  className="px-6 py-2.5 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 text-white bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Guardando...' : 'Guardar Cambios'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export default EditEmployeeModal

