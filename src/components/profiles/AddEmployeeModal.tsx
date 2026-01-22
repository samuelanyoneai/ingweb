import { useState, useEffect } from 'react'
import { X, Mail, AlertCircle, CheckCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { addEmployeeApi, type AddEmployeeInput, type AddEmployeeResponse } from '../../api/auth'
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

type AddEmployeeModalProps = {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

const AddEmployeeModal = ({ isOpen, onClose, onSuccess }: AddEmployeeModalProps) => {
  const { user } = useAppStore()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<AddEmployeeResponse | null>(null)
  const [departments, setDepartments] = useState<Department[]>([])
  const [roles, setRoles] = useState<Role[]>([])
  const [shifts, setShifts] = useState<Shift[]>([])

  // Form states
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [idNumber, setIdNumber] = useState('')
  const [personalEmail, setPersonalEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [roleId, setRoleId] = useState('')
  const [shiftId, setShiftId] = useState('')

  useEffect(() => {
    if (isOpen) {
      loadDepartments()
      loadRoles()
      loadShifts()
      // Reset form
      resetForm()
      setError(null)
      setSuccess(null)
    }
  }, [isOpen])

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
      
      // Seleccionar "Empleado" por defecto
      const empleadoRole = data?.find(r => r.name === 'Empleado')
      if (empleadoRole) {
        setRoleId(empleadoRole.id)
      }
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
      
      // Seleccionar "Turno Estándar" por defecto
      const standardShift = data?.find(s => s.name === 'Turno Estándar')
      if (standardShift) {
        setShiftId(standardShift.id)
      }
    } catch (err) {
      console.error('Error al cargar turnos:', err)
    }
  }

  // Formatear hora para mostrar (HH:MM)
  const formatTime = (time: string) => {
    if (!time) return ''
    return time.substring(0, 5)
  }

  const resetForm = () => {
    setFirstName('')
    setLastName('')
    setIdNumber('')
    setPersonalEmail('')
    setPhone('')
    setDepartmentId('')
    setRoleId('')
    setShiftId('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    // Validaciones
    if (!firstName.trim() || !lastName.trim() || !idNumber.trim() || !personalEmail.trim()) {
      setError('Por favor, completa todos los campos obligatorios')
      return
    }

    // Validar longitud de CI (10 dígitos)
    if (idNumber.trim().length !== 10) {
      setError('El número de cédula debe tener exactamente 10 dígitos')
      return
    }

    // Validar que CI sea solo números
    if (!/^\d+$/.test(idNumber.trim())) {
      setError('El número de cédula debe contener solo dígitos')
      return
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(personalEmail)) {
      setError('Por favor, ingresa un correo electrónico válido')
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
      setError('No se encontró información de la empresa. Por favor, inicia sesión nuevamente.')
      return
    }

    setLoading(true)
    try {
      const input: AddEmployeeInput = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        idNumber: idNumber.trim(),
        personalEmail: personalEmail.trim(),
        phone: phone.trim() || undefined,
        departmentId: departmentId || undefined,
        roleId: roleId || undefined,
        shiftId: shiftId || undefined,
      }

      const response = await addEmployeeApi(input, user.companyId)
      setSuccess(response)
      
      // Notificar éxito y cerrar después de 5 segundos
      setTimeout(() => {
        onSuccess()
        onClose()
      }, 5000)
    } catch (err: any) {
      setError(err?.message || 'Error al agregar empleado')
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
                Agregar Nuevo Empleado
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Se generará automáticamente el correo corporativo y contraseña
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          {/* Success Message */}
          {success && (
            <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-start">
                <CheckCircle className="text-green-600 mt-0.5 mr-3 flex-shrink-0" size={20} />
                <div className="flex-1">
                  <h3 className="font-semibold text-green-800 mb-2">
                    ¡Empleado agregado exitosamente!
                  </h3>
                  <div className="text-sm text-green-700 space-y-1">
                    <p><strong>Nombre:</strong> {success.employee.fullName}</p>
                    <p><strong>Código:</strong> {success.employee.employeeCode}</p>
                    <p><strong>Correo corporativo:</strong> {success.credentials.email}</p>
                    <p><strong>Contraseña:</strong> {success.credentials.password}</p>
                  </div>
                  <div className="mt-3 flex items-center text-xs text-green-600">
                    <Mail size={14} className="mr-1" />
                    <span>Credenciales enviadas a: {personalEmail}</span>
                  </div>
                  <p className="text-xs text-green-600 mt-2">
                    Este modal se cerrará automáticamente...
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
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
          {!success && (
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
                    placeholder="Juan Pablo"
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
                    placeholder="Pérez González"
                    required
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-gray-900 placeholder:text-gray-400"
                  />
                </div>
              </div>

              {/* Cédula y Email Personal */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Número de Cédula *
                  </label>
                  <input
                    type="text"
                    value={idNumber}
                    onChange={(e) => setIdNumber(e.target.value)}
                    placeholder="1234567890"
                    required
                    maxLength={10}
                    pattern="\d{10}"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-gray-900 placeholder:text-gray-400"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Debe tener exactamente 10 dígitos
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Correo Personal *
                  </label>
                  <input
                    type="email"
                    value={personalEmail}
                    onChange={(e) => setPersonalEmail(e.target.value)}
                    placeholder="juan.perez@gmail.com"
                    required
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-gray-900 placeholder:text-gray-400"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Las credenciales se enviarán a este correo
                  </p>
                </div>
              </div>

              {/* Teléfono y Departamento */}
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
                    Puede asignarse después si es necesario
                  </p>
                </div>
              </div>

              {/* Rol y Turno */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rol *
                  </label>
                  <select
                    value={roleId}
                    onChange={(e) => setRoleId(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-gray-900"
                  >
                    <option value="">Seleccionar rol...</option>
                    {roles.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.name} {role.description && `- ${role.description}`}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Define los permisos del empleado
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Horario de Trabajo *
                  </label>
                  <select
                    value={shiftId}
                    onChange={(e) => setShiftId(e.target.value)}
                    required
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
                    Hora de entrada y salida
                  </p>
                </div>
              </div>

              {/* Info Box */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start">
                  <Mail className="text-blue-600 mt-0.5 mr-3 flex-shrink-0" size={18} />
                  <div className="text-sm text-blue-800">
                    <p className="font-medium mb-1">El sistema generará automáticamente:</p>
                    <ul className="list-disc list-inside space-y-1 text-blue-700">
                      <li>Correo corporativo (@punto.com)</li>
                      <li>Contraseña segura aleatoria</li>
                      <li>Código de empleado único</li>
                    </ul>
                    <p className="mt-2 text-xs">
                      Las credenciales se enviarán al correo personal proporcionado
                    </p>
                  </div>
                </div>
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
                  {loading ? 'Agregando...' : 'Agregar Empleado'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export default AddEmployeeModal

