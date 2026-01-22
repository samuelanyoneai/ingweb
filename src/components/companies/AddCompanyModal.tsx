import { useState } from 'react'
import { X } from 'lucide-react'
import type { CreateCompanyData } from '../../api/companies'
import FormInput from '../common/FormInput'

interface AddCompanyModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: CreateCompanyData) => Promise<void>
}

const AddCompanyModal = ({ isOpen, onClose, onSubmit }: AddCompanyModalProps) => {
  console.log('AddCompanyModal rendered, isOpen:', isOpen)
  
  const [formData, setFormData] = useState<CreateCompanyData>({
    name: '',
    business_name: '',
    ruc: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: 'Ecuador',
    industry: '',
    size: 'medium',
    website: '',
    subscription_plan: 'basic',
    max_employees: 50,
    // Datos del administrador
    admin_first_name: '',
    admin_last_name: '',
    admin_email: '',
    admin_phone: '',
    admin_password: ''
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'max_employees' ? parseInt(value) || 50 : value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    // Validaciones básicas
    if (!formData.name.trim()) {
      setError('El nombre de la empresa es requerido')
      return
    }

    if (!formData.business_name.trim()) {
      setError('La razón social es requerida')
      return
    }

    // Validar RUC si está presente (13 dígitos)
    if (formData.ruc && formData.ruc.trim()) {
      if (formData.ruc.trim().length !== 13) {
        setError('El RUC debe tener exactamente 13 dígitos')
        return
      }
      if (!/^\d+$/.test(formData.ruc.trim())) {
        setError('El RUC debe contener solo dígitos')
        return
      }
    }

    if (!formData.email.trim() || !formData.email.includes('@')) {
      setError('El email de la empresa es requerido y debe ser válido')
      return
    }

    // Validar teléfono si está presente (10 dígitos)
    if (formData.phone && formData.phone.trim()) {
      if (formData.phone.trim().length !== 10) {
        setError('El teléfono debe tener exactamente 10 dígitos')
        return
      }
      if (!/^\d+$/.test(formData.phone.trim())) {
        setError('El teléfono debe contener solo dígitos')
        return
      }
    }

    // Validar teléfono del admin si está presente (10 dígitos)
    if (formData.admin_phone && formData.admin_phone.trim()) {
      if (formData.admin_phone.trim().length !== 10) {
        setError('El teléfono del administrador debe tener exactamente 10 dígitos')
        return
      }
      if (!/^\d+$/.test(formData.admin_phone.trim())) {
        setError('El teléfono del administrador debe contener solo dígitos')
        return
      }
    }

    // Validaciones del administrador
    if (!formData.admin_first_name.trim()) {
      setError('El nombre del administrador es requerido')
      return
    }

    if (!formData.admin_last_name.trim()) {
      setError('El apellido del administrador es requerido')
      return
    }

    if (!formData.admin_email.trim() || !formData.admin_email.includes('@')) {
      setError('El email del administrador es requerido y debe ser válido')
      return
    }

    if (!formData.admin_password.trim() || formData.admin_password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres')
      return
    }

    try {
      setLoading(true)
      await onSubmit(formData)
      
      // Resetear formulario
      setFormData({
        name: '',
        business_name: '',
        ruc: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        country: 'Ecuador',
        industry: '',
        size: 'medium',
        website: '',
        subscription_plan: 'basic',
        max_employees: 50,
        admin_first_name: '',
        admin_last_name: '',
        admin_email: '',
        admin_phone: '',
        admin_password: ''
      })
      
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear la empresa')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) {
    console.log('Modal is closed, returning null')
    return null
  }
  
  console.log('Modal is open, rendering...')

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto mx-4">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-800">Registrar Nueva Empresa</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {/* Información Básica */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Información Básica</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput
                label="Nombre de la Empresa *"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Ej: Tech Solutions"
                required
              />
              
              <FormInput
                label="Razón Social *"
                name="business_name"
                value={formData.business_name}
                onChange={handleChange}
                placeholder="Tech Solutions S.A."
                required
              />

              <div>
                <FormInput
                  label="RUC / Identificador Fiscal"
                  name="ruc"
                  value={formData.ruc || ''}
                  onChange={handleChange}
                  placeholder="0992837465001"
                  maxLength={13}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Debe tener exactamente 13 dígitos (ej: 0992837465001)
                </p>
              </div>

              <FormInput
                label="Correo Electrónico *"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="contacto@empresa.com"
                required
              />

              <div>
                <FormInput
                  label="Teléfono"
                  name="phone"
                  value={formData.phone || ''}
                  onChange={handleChange}
                  placeholder="0999999999"
                  maxLength={10}
                  pattern="[0-9]{10}"
                />
                <p className="text-xs text-gray-500 mt-1">
                  10 dígitos numéricos (ej: 0999999999)
                </p>
              </div>

              <FormInput
                label="Sitio Web"
                name="website"
                value={formData.website || ''}
                onChange={handleChange}
                placeholder="https://www.empresa.com"
              />
            </div>
          </div>

          {/* Ubicación */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Ubicación</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput
                label="Ciudad"
                name="city"
                value={formData.city || ''}
                onChange={handleChange}
                placeholder="Guayaquil"
              />

              <FormInput
                label="País"
                name="country"
                value={formData.country || 'Ecuador'}
                onChange={handleChange}
                placeholder="Ecuador"
              />

              <div className="md:col-span-2">
                <FormInput
                  label="Dirección"
                  name="address"
                  value={formData.address || ''}
                  onChange={handleChange}
                  placeholder="Av. Principal 123"
                />
              </div>
            </div>
          </div>

          {/* Detalles de la Empresa */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Detalles de la Empresa</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Industria / Rubro
                </label>
                <input
                  type="text"
                  name="industry"
                  value={formData.industry || ''}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="Tecnología, Retail, etc."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tamaño de la Empresa
                </label>
                <select
                  name="size"
                  value={formData.size || 'medium'}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                >
                  <option value="small">Pequeña (1-20 empleados)</option>
                  <option value="medium">Mediana (21-100 empleados)</option>
                  <option value="large">Grande (100+ empleados)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Plan de Suscripción
                </label>
                <select
                  name="subscription_plan"
                  value={formData.subscription_plan || 'basic'}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                >
                  <option value="basic">Básico</option>
                  <option value="pro">Profesional</option>
                  <option value="enterprise">Empresarial</option>
                </select>
              </div>

              <FormInput
                label="Máximo de Empleados"
                name="max_employees"
                type="number"
                value={formData.max_employees?.toString() || '50'}
                onChange={handleChange}
                min="1"
                max="10000"
              />
            </div>
          </div>

          {/* Datos del Administrador */}
          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Datos del Administrador</h3>
            <p className="text-sm text-gray-600 mb-4">
              Este usuario tendrá acceso completo para gestionar la empresa
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput
                label="Nombre del Administrador *"
                name="admin_first_name"
                value={formData.admin_first_name}
                onChange={handleChange}
                placeholder="Juan"
                required
              />

              <FormInput
                label="Apellido del Administrador *"
                name="admin_last_name"
                value={formData.admin_last_name}
                onChange={handleChange}
                placeholder="Pérez"
                required
              />

              <FormInput
                label="Email del Administrador *"
                name="admin_email"
                type="email"
                value={formData.admin_email}
                onChange={handleChange}
                placeholder="admin@empresa.com"
                required
              />

              <div>
                <FormInput
                  label="Teléfono del Administrador"
                  name="admin_phone"
                  value={formData.admin_phone || ''}
                  onChange={handleChange}
                  placeholder="0999999999"
                  maxLength={10}
                  pattern="[0-9]{10}"
                />
                <p className="text-xs text-gray-500 mt-1">
                  10 dígitos numéricos (ej: 0999999999)
                </p>
              </div>

              <div className="md:col-span-2">
                <FormInput
                  label="Contraseña *"
                  name="admin_password"
                  type="password"
                  value={formData.admin_password}
                  onChange={handleChange}
                  placeholder="Mínimo 6 caracteres"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  El administrador usará esta contraseña para iniciar sesión
                </p>
              </div>
            </div>
          </div>

          {/* Botones */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading}
            >
              {loading ? 'Registrando...' : 'Registrar Empresa'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddCompanyModal

