import { useEffect, useState } from 'react'
import { useAppStore } from '../store/appStore'
import { useCompaniesStore } from '../store/companiesStore'
import { Building2, Users, TrendingUp, Briefcase, Plus } from 'lucide-react'
import CompaniesTable from '../components/companies/CompaniesTable'
import AddCompanyModal from '../components/companies/AddCompanyModal'
import EditCompanyModal from '../components/companies/EditCompanyModal'
import ViewCompanyModal from '../components/companies/ViewCompanyModal'
import type { CompanyWithStats } from '../api/companies'

const SuperAdminDashboard = () => {
  const { user } = useAppStore()
  const { 
    companies, 
    loading, 
    error,
    loadCompanies,
    createNewCompany,
    updateExistingCompany,
    deactivateCompanyById,
    activateCompanyById,
    clearError
  } = useCompaniesStore()

  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [selectedCompany, setSelectedCompany] = useState<CompanyWithStats | null>(null)

  useEffect(() => {
    loadCompanies()
  }, [])

  // Calcular estadísticas generales
  const totalCompanies = companies.length
  const activeCompanies = companies.filter(c => c.subscription_status === 'active').length
  const totalEmployees = companies.reduce((sum, c) => sum + c.total_employees, 0)
  const totalUsers = companies.reduce((sum, c) => sum + c.total_users, 0)

  const handleAddCompany = async (companyData: any) => {
    console.log('handleAddCompany called with:', companyData)
    try {
      await createNewCompany(companyData, user?.id || '')
      console.log('Company created successfully')
      setIsAddModalOpen(false)
    } catch (error) {
      console.error('Error creating company:', error)
    }
  }

  const handleOpenModal = () => {
    console.log('Opening modal...')
    setIsAddModalOpen(true)
  }

  const handleDeactivate = async (companyId: string) => {
    if (window.confirm('¿Está seguro de desactivar esta empresa? Los usuarios no podrán acceder al sistema.')) {
      try {
        await deactivateCompanyById(companyId)
      } catch (error) {
        console.error('Error deactivating company:', error)
      }
    }
  }

  const handleActivate = async (companyId: string) => {
    try {
      await activateCompanyById(companyId)
    } catch (error) {
      console.error('Error activating company:', error)
    }
  }

  const handleViewDetails = (companyId: string) => {
    const company = companies.find(c => c.id === companyId)
    if (company) {
      setSelectedCompany(company)
      setIsViewModalOpen(true)
    }
  }

  const handleEdit = (companyId: string) => {
    const company = companies.find(c => c.id === companyId)
    if (company) {
      setSelectedCompany(company)
      setIsEditModalOpen(true)
    }
  }

  const handleUpdateCompany = async (companyId: string, updates: any) => {
    try {
      await updateExistingCompany(companyId, updates)
      setIsEditModalOpen(false)
      setSelectedCompany(null)
    } catch (error) {
      console.error('Error updating company:', error)
    }
  }

  if (loading && companies.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
            Panel de SuperAdministrador
          </h1>
          <p className="mt-2 text-gray-600">
            Gestiona todas las empresas registradas en la plataforma
          </p>
        </div>
        <button
          onClick={handleOpenModal}
          className="flex items-center gap-2 bg-teal-600 text-white px-6 py-3 rounded-lg hover:bg-teal-700 transition-colors shadow-sm"
        >
          <Plus size={20} />
          Registrar Empresa
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex justify-between items-center">
          <span>{error}</span>
          <button onClick={clearError} className="text-red-900 hover:text-red-700">
            ✕
          </button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={<Building2 size={24} className="text-teal-600" />}
          title="Total de Empresas"
          value={totalCompanies.toString()}
          subtitle={`${activeCompanies} activas`}
        />
        <StatCard
          icon={<Users size={24} className="text-blue-600" />}
          title="Total de Empleados"
          value={totalEmployees.toString()}
          subtitle="En todas las empresas"
        />
        <StatCard
          icon={<TrendingUp size={24} className="text-green-600" />}
          title="Usuarios del Sistema"
          value={totalUsers.toString()}
          subtitle="Usuarios registrados"
        />
        <StatCard
          icon={<Briefcase size={24} className="text-purple-600" />}
          title="Promedio Empleados/Empresa"
          value={totalCompanies > 0 ? Math.round(totalEmployees / totalCompanies).toString() : '0'}
          subtitle="Por empresa"
        />
      </div>

      {/* Companies Table */}
      <div>
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Empresas Registradas</h2>
        <CompaniesTable
          companies={companies}
          onEdit={handleEdit}
          onDeactivate={handleDeactivate}
          onActivate={handleActivate}
          onViewDetails={handleViewDetails}
        />
      </div>

      {/* Add Company Modal */}
      <AddCompanyModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddCompany}
      />

      {/* Edit Company Modal */}
      <EditCompanyModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false)
          setSelectedCompany(null)
        }}
        onSubmit={handleUpdateCompany}
        company={selectedCompany}
      />

      {/* View Company Modal */}
      <ViewCompanyModal
        isOpen={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false)
          setSelectedCompany(null)
        }}
        company={selectedCompany}
      />
    </div>
  )
}

// Componente auxiliar para las tarjetas de estadísticas
const StatCard = ({ icon, title, value, subtitle }: any) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
        <h4 className="text-2xl font-bold text-gray-800">{value}</h4>
        <span className="text-sm text-gray-400 mt-1">{subtitle}</span>
      </div>
      <div className="p-3 bg-gray-50 rounded-lg">
        {icon}
      </div>
    </div>
  )
}

export default SuperAdminDashboard

