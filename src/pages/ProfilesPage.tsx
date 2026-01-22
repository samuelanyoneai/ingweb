import { Search, Plus, Loader2 } from 'lucide-react'
import ProfileTable from '../components/profiles/ProfileTable'
import MyProfile from '../components/profiles/MyProfile'
import AddEmployeeModal from '../components/profiles/AddEmployeeModal'
import EditEmployeeModal from '../components/profiles/EditEmployeeModal'
import DeleteConfirmModal from '../components/profiles/DeleteConfirmModal'
import type { Profile } from '../types/profile.types'
import { useAppStore } from '../store/appStore'
import { useState, useEffect } from 'react'
import { getAllEmployees, searchEmployees, transformEmployeesForTable, deleteEmployee, type EmployeeForTable } from '../api/employees'

const ProfilesPage = () => {
  const { user } = useAppStore()
  const [employees, setEmployees] = useState<EmployeeForTable[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [isAddEmployeeModalOpen, setIsAddEmployeeModalOpen] = useState(false)
  const [isEditEmployeeModalOpen, setIsEditEmployeeModalOpen] = useState(false)
  const [isDeleteConfirmModalOpen, setIsDeleteConfirmModalOpen] = useState(false)
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null)
  const [selectedEmployeeName, setSelectedEmployeeName] = useState<string>('')
  const [deleteLoading, setDeleteLoading] = useState(false)

  // Verificar si el usuario puede agregar empleados
  const canAddEmployee = user?.role === 'SuperAdmin' || user?.role === 'AdminRRHH'

  // Cargar empleados al montar el componente
  useEffect(() => {
    loadEmployees()
  }, [])

  // Buscar empleados cuando cambia el término de búsqueda
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      handleSearch()
    }, 300) // Debounce de 300ms

    return () => clearTimeout(delayDebounce)
  }, [searchTerm])

  const loadEmployees = async () => {
    if (!user?.companyId) {
      console.error('No company ID available')
      setError('No se encontró información de la empresa.')
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      const data = await getAllEmployees(user.companyId)
      const transformedData = transformEmployeesForTable(data)
      setEmployees(transformedData)
    } catch (err: any) {
      console.error('Error al cargar empleados:', err)
      setError('Error al cargar empleados. Por favor, intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async () => {
    if (!user?.companyId) {
      console.error('No company ID available')
      return
    }

    if (!searchTerm.trim()) {
      loadEmployees()
      return
    }

    try {
      setLoading(true)
      setError(null)
      const data = await searchEmployees(searchTerm, user.companyId)
      const transformedData = transformEmployeesForTable(data)
      setEmployees(transformedData)
    } catch (err: any) {
      console.error('Error al buscar empleados:', err)
      setError('Error al buscar empleados.')
    } finally {
      setLoading(false)
    }
  }

  const handleAddEmployeeSuccess = () => {
    console.log('Empleado agregado exitosamente')
    // Recargar lista de empleados desde la BD
    loadEmployees()
  }

  const handleEditEmployee = (profileId: string | number) => {
    // Buscar el empleado real por el profileId
    const employee = employees.find(emp => {
      // Comparar directamente si el ID es string, o convertir a número si es necesario
      if (typeof profileId === 'string') {
        return emp.id === profileId
      }
      // Para IDs numéricos (legacy), usar el hash del UUID
      return parseInt(emp.id.substring(0, 8), 16) === profileId
    })
    
    if (employee) {
      setSelectedEmployeeId(employee.id)
      setIsEditEmployeeModalOpen(true)
    }
  }

  const handleEditEmployeeSuccess = () => {
    console.log('Empleado actualizado exitosamente')
    loadEmployees()
  }

  const handleDeleteEmployee = (profileId: string | number) => {
    // Buscar el empleado real por el profileId
    const employee = employees.find(emp => {
      // Comparar directamente si el ID es string, o convertir a número si es necesario
      if (typeof profileId === 'string') {
        return emp.id === profileId
      }
      // Para IDs numéricos (legacy), usar el hash del UUID
      return parseInt(emp.id.substring(0, 8), 16) === profileId
    })
    
    if (employee) {
      setSelectedEmployeeId(employee.id)
      setSelectedEmployeeName(employee.name)
      setIsDeleteConfirmModalOpen(true)
    }
  }

  const confirmDelete = async () => {
    if (!selectedEmployeeId || !user?.companyId) return

    setDeleteLoading(true)
    try {
      await deleteEmployee(selectedEmployeeId, user.companyId)
      console.log('Empleado eliminado exitosamente')
      setIsDeleteConfirmModalOpen(false)
      loadEmployees() // Recargar lista
    } catch (err: any) {
      setError(err?.message || 'Error al eliminar empleado')
    } finally {
      setDeleteLoading(false)
      setSelectedEmployeeId(null)
      setSelectedEmployeeName('')
    }
  }

  // Convertir EmployeeForTable a Profile para mantener compatibilidad con ProfileTable
  const profiles: Profile[] = employees.map(emp => ({
    id: parseInt(emp.id.substring(0, 8), 16), // Convertir UUID a número simple para el componente
    name: emp.name,
    role: emp.role,
    email: emp.email,
    status: emp.status,
    avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(emp.name)}&background=random`,
  }))

  // 1. VISTA DE EMPLEADO: Solo ve su propio perfil
  if (user?.role === 'Empleado') {
    return (
      <div className="h-full flex flex-col">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Mi Perfil</h1>
          <p className="mt-2 text-gray-600">Gestiona tu información personal y preferencias.</p>
        </div>
        <div className="flex-1 overflow-y-auto min-h-0">
          <MyProfile />
        </div>
      </div>
    )
  }

  // 2. VISTA DE MANAGER / ADMIN: Ve la lista completa
  return (
    // 'h-full flex flex-col' se queda igual
    <div className="h-full flex flex-col">

      {/* === FILA 1: CABECERO (Responsivo) === */}
      {/* 'flex-col': Apilado vertical por defecto (móvil)
        'md:flex-row': Layout horizontal en 'md' y más grandes
        'md:justify-between': Espaciado en 'md' y más grandes
      */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
            Personal
          </h1>
          <p className="mt-2 text-gray-600">
            Gestiona los perfiles y roles de tu equipo.
          </p>
        </div>

        {/* Contenedor para los botones/búsqueda */}
        {/* 'flex-col': Apilado vertical en móvil
          'md:flex-row': Horizontal en escritorio
          'space-y-3': Espacio vertical en móvil
          'md:space-y-0': Sin espacio vertical en escritorio
          'md:space-x-4': Espacio horizontal en escritorio
          'mt-4': Margen superior en móvil
          'md:mt-0': Sin margen en escritorio
        */}
        <div className="flex flex-col md:flex-row md:items-center space-y-3 md:space-y-0 md:space-x-4 mt-4 md:mt-0">
          {/* Barra de Búsqueda */}
          <div className="flex items-center bg-white rounded-lg px-3 shadow-sm border border-gray-200">
            <Search size={20} className="text-gray-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar perfil..."
              // 'w-full': Ocupa todo el ancho en móvil
              className="bg-transparent h-10 pl-2 outline-none w-full md:w-auto text-gray-900 placeholder:text-gray-400"
            />
          </div>

          {/* Botón de Añadir - Solo para SuperAdmin y AdminRRHH */}
          {canAddEmployee && (
            <button 
              onClick={() => setIsAddEmployeeModalOpen(true)}
              className="flex items-center justify-center bg-gray-800 text-white font-semibold py-2 px-4 rounded-lg hover:bg-gray-700 transition-colors"
            >
              <Plus size={20} className="mr-2" />
              Añadir Empleado
            </button>
          )}
        </div>
      </div>

      {/* Modales */}
      <AddEmployeeModal
        isOpen={isAddEmployeeModalOpen}
        onClose={() => setIsAddEmployeeModalOpen(false)}
        onSuccess={handleAddEmployeeSuccess}
      />

      {selectedEmployeeId && (
        <EditEmployeeModal
          isOpen={isEditEmployeeModalOpen}
          onClose={() => {
            setIsEditEmployeeModalOpen(false)
            setSelectedEmployeeId(null)
          }}
          onSuccess={handleEditEmployeeSuccess}
          employeeId={selectedEmployeeId}
        />
      )}

      <DeleteConfirmModal
        isOpen={isDeleteConfirmModalOpen}
        onClose={() => {
          setIsDeleteConfirmModalOpen(false)
          setSelectedEmployeeId(null)
          setSelectedEmployeeName('')
        }}
        onConfirm={confirmDelete}
        employeeName={selectedEmployeeName}
        loading={deleteLoading}
      />

      {/* === FILA 2: TABLA DE PERFILES === */}
      {/* 'min-h-0' es clave para que el 'overflow-y-auto' funcione */}
      <div className="flex-1 bg-white rounded-lg shadow-sm border border-gray-100 p-2 md:p-6 min-h-0">
        <div className="h-full overflow-y-auto">

          <h2 className="text-xl font-semibold mb-4 hidden md:block">
            Lista de Perfiles ({profiles.length})
          </h2>

          {/* Loading state */}
          {loading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="animate-spin text-gray-400 mr-2" size={24} />
              <span className="text-gray-600">Cargando empleados...</span>
            </div>
          )}

          {/* Error state */}
          {error && !loading && (
            <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && profiles.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              {searchTerm ? (
                <>
                  <p className="text-lg mb-2">No se encontraron resultados</p>
                  <p className="text-sm">Intenta con otro término de búsqueda</p>
                </>
              ) : (
                <>
                  <p className="text-lg mb-2">No hay empleados registrados</p>
                  <p className="text-sm">Agrega el primer empleado usando el botón "Añadir Empleado"</p>
                </>
              )}
            </div>
          )}

          {/* Table */}
          {!loading && !error && profiles.length > 0 && (
            <ProfileTable 
              profiles={profiles}
              onEdit={canAddEmployee ? handleEditEmployee : undefined}
              onDelete={canAddEmployee ? handleDeleteEmployee : undefined}
            />
          )}

        </div>
      </div>
    </div>
  )
}

export default ProfilesPage