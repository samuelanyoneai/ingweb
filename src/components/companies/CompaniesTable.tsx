import type { CompanyWithStats } from '../../api/companies'
import { Building2, Users, Briefcase, MoreVertical } from 'lucide-react'

interface CompaniesTableProps {
  companies: CompanyWithStats[]
  onEdit: (companyId: string) => void
  onDeactivate: (companyId: string) => void
  onActivate: (companyId: string) => void
  onViewDetails: (companyId: string) => void
}

const CompaniesTable = ({ companies, onEdit, onDeactivate, onActivate, onViewDetails }: CompaniesTableProps) => {
  const getPlanBadgeColor = (plan: string) => {
    switch (plan) {
      case 'basic': return 'bg-gray-100 text-gray-700'
      case 'pro': return 'bg-blue-100 text-blue-700'
      case 'enterprise': return 'bg-purple-100 text-purple-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-700'
      case 'suspended': return 'bg-yellow-100 text-yellow-700'
      case 'cancelled': return 'bg-red-100 text-red-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  if (companies.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
        <Building2 size={48} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-semibold text-gray-800 mb-2">No hay empresas registradas</h3>
        <p className="text-gray-600">Comienza registrando tu primera empresa</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Empresa
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                RUC
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Empleados
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Plan
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Estado
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {companies.map((company) => (
              <tr key={company.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10 bg-teal-100 rounded-lg flex items-center justify-center">
                      <Building2 size={20} className="text-teal-600" />
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">{company.name}</div>
                      <div className="text-sm text-gray-500">{company.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                  {company.ruc || 'N/A'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center text-sm text-gray-700">
                    <Users size={16} className="mr-1 text-gray-400" />
                    {company.total_employees} / {company.max_employees}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getPlanBadgeColor(company.subscription_plan)}`}>
                    {company.subscription_plan.toUpperCase()}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeColor(company.subscription_status)}`}>
                    {company.subscription_status === 'active' ? 'Activo' : 
                     company.subscription_status === 'suspended' ? 'Suspendido' : 'Cancelado'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onViewDetails(company.id)}
                      className="text-teal-600 hover:text-teal-900 transition-colors"
                    >
                      Ver
                    </button>
                    <button
                      onClick={() => onEdit(company.id)}
                      className="text-blue-600 hover:text-blue-900 transition-colors"
                    >
                      Editar
                    </button>
                    {company.is_active ? (
                      <button
                        onClick={() => onDeactivate(company.id)}
                        className="text-red-600 hover:text-red-900 transition-colors"
                      >
                        Desactivar
                      </button>
                    ) : (
                      <button
                        onClick={() => onActivate(company.id)}
                        className="text-green-600 hover:text-green-900 transition-colors"
                      >
                        Activar
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden divide-y divide-gray-200">
        {companies.map((company) => (
          <div key={company.id} className="p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center">
                <div className="flex-shrink-0 h-12 w-12 bg-teal-100 rounded-lg flex items-center justify-center">
                  <Building2 size={24} className="text-teal-600" />
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-gray-900">{company.name}</h3>
                  <p className="text-xs text-gray-500">{company.email}</p>
                </div>
              </div>
              <button className="text-gray-400 hover:text-gray-600">
                <MoreVertical size={20} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-3">
              <div className="flex items-center text-sm text-gray-600">
                <Users size={16} className="mr-1 text-gray-400" />
                {company.total_employees} empleados
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Briefcase size={16} className="mr-1 text-gray-400" />
                {company.total_departments} depts.
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getPlanBadgeColor(company.subscription_plan)}`}>
                  {company.subscription_plan}
                </span>
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeColor(company.subscription_status)}`}>
                  {company.subscription_status === 'active' ? 'Activo' : 'Inactivo'}
                </span>
              </div>
              <button
                onClick={() => onViewDetails(company.id)}
                className="text-teal-600 text-sm font-medium"
              >
                Ver detalles
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default CompaniesTable

