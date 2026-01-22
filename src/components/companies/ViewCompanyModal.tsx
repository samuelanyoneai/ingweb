import { X, Building2, Mail, Phone, Globe, MapPin, Users, Briefcase, Calendar, CreditCard } from 'lucide-react'
import type { CompanyWithStats } from '../../api/companies'

interface ViewCompanyModalProps {
  isOpen: boolean
  onClose: () => void
  company: CompanyWithStats | null
}

const ViewCompanyModal = ({ isOpen, onClose, company }: ViewCompanyModalProps) => {
  if (!isOpen || !company) return null

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const getPlanName = (plan: string) => {
    const plans: Record<string, string> = {
      basic: 'Básico',
      pro: 'Pro',
      enterprise: 'Enterprise'
    }
    return plans[plan] || plan
  }

  const getStatusName = (status: string) => {
    const statuses: Record<string, string> = {
      active: 'Activo',
      suspended: 'Suspendido',
      cancelled: 'Cancelado'
    }
    return statuses[status] || status
  }

  const getSizeName = (size: string) => {
    const sizes: Record<string, string> = {
      small: 'Pequeña (1-50 empleados)',
      medium: 'Mediana (51-200 empleados)',
      large: 'Grande (201+ empleados)'
    }
    return sizes[size] || size
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-start p-6 border-b border-gray-100">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 h-16 w-16 bg-teal-100 rounded-xl flex items-center justify-center">
              <Building2 size={32} className="text-teal-600" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-gray-800">{company.name}</h3>
              <p className="text-sm text-gray-600 mt-1">{company.business_name}</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Estadísticas Rápidas */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center gap-2 text-blue-600 mb-2">
                <Users size={20} />
                <span className="font-medium">Empleados</span>
              </div>
              <p className="text-2xl font-bold text-gray-800">
                {company.total_employees}
                <span className="text-sm text-gray-600 ml-2">/ {company.max_employees}</span>
              </p>
            </div>

            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-center gap-2 text-green-600 mb-2">
                <Users size={20} />
                <span className="font-medium">Usuarios</span>
              </div>
              <p className="text-2xl font-bold text-gray-800">{company.total_users}</p>
            </div>

            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="flex items-center gap-2 text-purple-600 mb-2">
                <Briefcase size={20} />
                <span className="font-medium">Departamentos</span>
              </div>
              <p className="text-2xl font-bold text-gray-800">{company.total_departments}</p>
            </div>
          </div>

          {/* Información de Contacto */}
          <div>
            <h4 className="text-lg font-semibold text-gray-800 mb-3">Información de Contacto</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {company.email && (
                <div className="flex items-start gap-3">
                  <Mail size={20} className="text-gray-400 mt-1" />
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="text-gray-800">{company.email}</p>
                  </div>
                </div>
              )}

              {company.phone && (
                <div className="flex items-start gap-3">
                  <Phone size={20} className="text-gray-400 mt-1" />
                  <div>
                    <p className="text-sm text-gray-500">Teléfono</p>
                    <p className="text-gray-800">{company.phone}</p>
                  </div>
                </div>
              )}

              {company.website && (
                <div className="flex items-start gap-3">
                  <Globe size={20} className="text-gray-400 mt-1" />
                  <div>
                    <p className="text-sm text-gray-500">Sitio Web</p>
                    <a 
                      href={company.website} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-teal-600 hover:text-teal-700 hover:underline"
                    >
                      {company.website}
                    </a>
                  </div>
                </div>
              )}

              {company.ruc && (
                <div className="flex items-start gap-3">
                  <CreditCard size={20} className="text-gray-400 mt-1" />
                  <div>
                    <p className="text-sm text-gray-500">RUC</p>
                    <p className="text-gray-800">{company.ruc}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Ubicación */}
          {(company.address || company.city || company.country) && (
            <div>
              <h4 className="text-lg font-semibold text-gray-800 mb-3">Ubicación</h4>
              <div className="flex items-start gap-3">
                <MapPin size={20} className="text-gray-400 mt-1" />
                <div>
                  {company.address && <p className="text-gray-800">{company.address}</p>}
                  {(company.city || company.country) && (
                    <p className="text-gray-600 text-sm">
                      {[company.city, company.country].filter(Boolean).join(', ')}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Información Empresarial */}
          <div>
            <h4 className="text-lg font-semibold text-gray-800 mb-3">Información Empresarial</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {company.industry && (
                <div>
                  <p className="text-sm text-gray-500">Industria</p>
                  <p className="text-gray-800">{company.industry}</p>
                </div>
              )}

              {company.size && (
                <div>
                  <p className="text-sm text-gray-500">Tamaño</p>
                  <p className="text-gray-800">{getSizeName(company.size)}</p>
                </div>
              )}
            </div>
          </div>

          {/* Suscripción */}
          <div>
            <h4 className="text-lg font-semibold text-gray-800 mb-3">Suscripción</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-gray-500">Plan</p>
                <span className={`inline-block mt-1 px-3 py-1 text-sm font-semibold rounded-full ${
                  company.subscription_plan === 'basic' ? 'bg-gray-100 text-gray-700' :
                  company.subscription_plan === 'pro' ? 'bg-blue-100 text-blue-700' :
                  'bg-purple-100 text-purple-700'
                }`}>
                  {getPlanName(company.subscription_plan)}
                </span>
              </div>

              <div>
                <p className="text-sm text-gray-500">Estado</p>
                <span className={`inline-block mt-1 px-3 py-1 text-sm font-semibold rounded-full ${
                  company.subscription_status === 'active' ? 'bg-green-100 text-green-700' :
                  company.subscription_status === 'suspended' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {getStatusName(company.subscription_status)}
                </span>
              </div>

              <div>
                <p className="text-sm text-gray-500">Estado General</p>
                <span className={`inline-block mt-1 px-3 py-1 text-sm font-semibold rounded-full ${
                  company.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {company.is_active ? 'Activa' : 'Inactiva'}
                </span>
              </div>
            </div>
          </div>

          {/* Fechas */}
          <div>
            <h4 className="text-lg font-semibold text-gray-800 mb-3">Fechas Importantes</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <Calendar size={20} className="text-gray-400 mt-1" />
                <div>
                  <p className="text-sm text-gray-500">Fecha de Registro</p>
                  <p className="text-gray-800">{formatDate(company.created_at)}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar size={20} className="text-gray-400 mt-1" />
                <div>
                  <p className="text-sm text-gray-500">Última Actualización</p>
                  <p className="text-gray-800">{formatDate(company.updated_at)}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar size={20} className="text-gray-400 mt-1" />
                <div>
                  <p className="text-sm text-gray-500">Inicio de Suscripción</p>
                  <p className="text-gray-800">{formatDate(company.subscription_start_date)}</p>
                </div>
              </div>

              {company.subscription_end_date && (
                <div className="flex items-start gap-3">
                  <Calendar size={20} className="text-gray-400 mt-1" />
                  <div>
                    <p className="text-sm text-gray-500">Fin de Suscripción</p>
                    <p className="text-gray-800">{formatDate(company.subscription_end_date)}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end p-6 border-t border-gray-100">
          <button
            onClick={onClose}
            className="px-6 py-2 text-white bg-teal-600 rounded-lg hover:bg-teal-700 transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}

export default ViewCompanyModal
