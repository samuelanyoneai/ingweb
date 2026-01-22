import { useEffect, useMemo, useState } from 'react'
import TaskCard from '../components/tasks/TaskCard'
import CreateTaskModal from '../components/tasks/CreateTaskModal'
import useTasksStore, { type Task } from '../store/tasksStore'
import { useAppStore } from '../store/appStore'
import { Plus, Search, Filter, CheckCircle2, Clock, AlertCircle } from 'lucide-react'

// Página principal de gestión de tareas con vista Kanban
const TasksPage = () => {
  const { tasks, loadTasks, addTask, updateTask, deleteTask, updateStatus } = useTasksStore()
  const user = useAppStore((s) => s.user)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  // Permisos: Solo SuperAdmin, AdminRRHH y Manager pueden crear tareas
  const canCreateTask = ['SuperAdmin', 'AdminRRHH', 'Manager'].includes(user?.role || '')

  // Cargar tareas al montar el componente
  useEffect(() => {
    if (user?.companyId) {
      loadTasks(user.companyId)
    }
  }, [user?.companyId])

  // Filtra tareas según búsqueda, estado y rol del usuario
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      // Empleados solo ven sus propias tareas
      if (user?.role === 'Empleado' && user.name) {
        if (t.assignee !== user.name) return false
      }
      if (statusFilter && t.status !== statusFilter) return false
      if (search && !(`${t.title} ${t.description} ${t.assignee}`).toLowerCase().includes(search.toLowerCase())) return false
      return true
    })
  }, [tasks, search, statusFilter, user])

  // Agrupar tareas por columnas para el tablero Kanban
  const columns = {
    todo: filteredTasks.filter(t => t.status === 'Pendiente'),
    inProgress: filteredTasks.filter(t => t.status === 'Iniciada' || t.status === 'En Progreso'),
    done: filteredTasks.filter(t => t.status === 'Completada'),
  }

  // Maneja la creación o actualización de tareas
  const handleSaveTask = async (taskData: Omit<Task, 'id' | 'status'>) => {
    if (!user?.companyId) {
      alert('Error: No se encontró información de la empresa')
      return
    }

    try {
      if (editingTask) {
        await updateTask(editingTask.id, taskData, user.companyId)
      } else {
        await addTask(user.companyId, taskData, user.id)
      }
      setIsModalOpen(false)
      setEditingTask(null)
    } catch (error: any) {
      console.error('Error al guardar tarea:', error)
      
      // Mostrar mensaje de error más descriptivo
      let errorMessage = 'Error al guardar la tarea. '
      
      if (error.code === '42P01') {
        errorMessage += '⚠️ La tabla "tasks" no existe. Por favor, ejecuta el script create-tasks-table.sql en tu base de datos.'
      } else if (error.message?.includes('relation "tasks" does not exist')) {
        errorMessage += '⚠️ La tabla "tasks" no existe. Por favor, ejecuta el script create-tasks-table.sql en tu base de datos.'
      } else if (error.code === '42501') {
        errorMessage += 'No tienes permisos para crear tareas.'
      } else {
        errorMessage += `Detalles: ${error.message || 'Error desconocido'}`
      }
      
      alert(errorMessage)
    }
  }

  const handleEditClick = (task: Task) => {
    setEditingTask(task)
    setIsModalOpen(true)
  }

  const handleDeleteClick = async (id: string) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar esta tarea?')) {
      return
    }
    
    try {
      await deleteTask(id, user?.companyId)
    } catch (error) {
      console.error('Error al eliminar tarea:', error)
      alert('Error al eliminar la tarea. Por favor, intenta de nuevo.')
    }
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingTask(null)
  }

  return (
    <div className="h-full flex flex-col space-y-6">

      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Tablero de Tareas</h1>
          <p className="text-gray-600 mt-1">Gestiona el flujo de trabajo de tu equipo.</p>
        </div>
        {canCreateTask && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors shadow-sm font-medium"
          >
            <Plus size={20} className="mr-2" />
            Nueva Tarea
          </button>
        )}
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 font-medium">Pendientes</p>
            <h3 className="text-2xl font-bold text-gray-800">{columns.todo.length}</h3>
          </div>
          <div className="p-3 bg-yellow-50 rounded-lg text-yellow-600">
            <AlertCircle size={24} />
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 font-medium">En Progreso</p>
            <h3 className="text-2xl font-bold text-gray-800">{columns.inProgress.length}</h3>
          </div>
          <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
            <Clock size={24} />
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 font-medium">Completadas</p>
            <h3 className="text-2xl font-bold text-gray-800">{columns.done.length}</h3>
          </div>
          <div className="p-3 bg-green-50 rounded-lg text-green-600">
            <CheckCircle2 size={24} />
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-4 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Buscar por título, responsable..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-gray-200 rounded-lg px-4 py-2 text-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">Todos los estados</option>
            <option value="Pendiente">Pendiente</option>
            <option value="En Progreso">En Progreso</option>
            <option value="Completada">Completada</option>
          </select>
          <button className="p-2 text-gray-500 hover:bg-gray-50 rounded-lg border border-gray-200">
            <Filter size={20} />
          </button>
        </div>
      </div>

      {/* Kanban Board Columns */}
      <div className="flex-1 pb-4 min-h-0">
        <div className="flex flex-col lg:flex-row gap-6 h-auto lg:h-full">

          {/* Column: Por Hacer */}
          <div className="flex-1 flex flex-col bg-gray-50 rounded-xl p-4 border border-gray-200/60">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-700 flex items-center">
                <span className="w-3 h-3 rounded-full bg-yellow-400 mr-2"></span>
                Por Hacer
                <span className="ml-2 bg-gray-200 text-gray-600 text-xs px-2 py-0.5 rounded-full">{columns.todo.length}</span>
              </h3>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto pr-2 custom-scrollbar">
              {columns.todo.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onChangeStatus={updateStatus}
                  onEdit={handleEditClick}
                  onDelete={handleDeleteClick}
                />
              ))}
              {columns.todo.length === 0 && (
                <div className="text-center py-10 text-gray-400 text-sm border-2 border-dashed border-gray-200 rounded-lg">
                  No hay tareas pendientes
                </div>
              )}
            </div>
          </div>

          {/* Column: En Progreso */}
          <div className="flex-1 flex flex-col bg-gray-50 rounded-xl p-4 border border-gray-200/60">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-700 flex items-center">
                <span className="w-3 h-3 rounded-full bg-blue-500 mr-2"></span>
                En Progreso
                <span className="ml-2 bg-gray-200 text-gray-600 text-xs px-2 py-0.5 rounded-full">{columns.inProgress.length}</span>
              </h3>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto pr-2 custom-scrollbar">
              {columns.inProgress.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onChangeStatus={updateStatus}
                  onEdit={handleEditClick}
                  onDelete={handleDeleteClick}
                />
              ))}
              {columns.inProgress.length === 0 && (
                <div className="text-center py-10 text-gray-400 text-sm border-2 border-dashed border-gray-200 rounded-lg">
                  No hay tareas en curso
                </div>
              )}
            </div>
          </div>

          {/* Column: Completado */}
          <div className="flex-1 flex flex-col bg-gray-50 rounded-xl p-4 border border-gray-200/60">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-700 flex items-center">
                <span className="w-3 h-3 rounded-full bg-green-500 mr-2"></span>
                Completado
                <span className="ml-2 bg-gray-200 text-gray-600 text-xs px-2 py-0.5 rounded-full">{columns.done.length}</span>
              </h3>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto pr-2 custom-scrollbar">
              {columns.done.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onChangeStatus={updateStatus}
                  onEdit={handleEditClick}
                  onDelete={handleDeleteClick}
                />
              ))}
              {columns.done.length === 0 && (
                <div className="text-center py-10 text-gray-400 text-sm border-2 border-dashed border-gray-200 rounded-lg">
                  No hay tareas completadas
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      <CreateTaskModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSubmit={handleSaveTask}
        initialData={editingTask}
      />
    </div>
  )
}

export default TasksPage
