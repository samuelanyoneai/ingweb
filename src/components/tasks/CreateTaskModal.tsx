import React, { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import type { Task, Priority } from '../../store/tasksStore'
import useProfilesStore from '../../store/profilesStore'
import useAppStore from '../../store/appStore'

type Props = {
  isOpen: boolean
  onClose: () => void
  onSubmit: (task: Omit<Task, 'id' | 'status'>) => void
  initialData?: Task | null
}

// Modal para crear o editar tareas
// Carga dinámicamente la lista de empleados desde profilesStore filtrados por empresa
const CreateTaskModal = ({ isOpen, onClose, onSubmit, initialData }: Props) => {
  const { profiles, loadEmployees, isLoading } = useProfilesStore()
  const { user } = useAppStore()
  
  // Carga empleados de la empresa actual cuando se abre el modal
  useEffect(() => {
    if (isOpen && user?.companyId) {
      loadEmployees(user.companyId)
    }
  }, [isOpen, user?.companyId])

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [assignee, setAssignee] = useState('')
  const [assignedToEmployeeId, setAssignedToEmployeeId] = useState('')
  const [priority, setPriority] = useState<Priority>('Media')
  const [date, setDate] = useState('')
  const [estHours, setEstHours] = useState('')
  const [timeValue, setTimeValue] = useState('')
  const [timeUnit, setTimeUnit] = useState<'hours' | 'days'>('hours')

  // Sincroniza el estado del formulario cuando se abre para editar o crear
  useEffect(() => {
    if (isOpen && initialData) {
      setTitle(initialData.title)
      setDescription(initialData.description || '')
      setAssignee(initialData.assignee || '')
      setAssignedToEmployeeId(initialData.assignedToEmployeeId || '')
      setPriority(initialData.priority || 'Media')
      setDate(initialData.date || '')
      setEstHours(initialData.estHours || '')
      
      // Parsear tiempo estimado existente
      if (initialData.estHours) {
        const timeStr = initialData.estHours.toLowerCase()
        if (timeStr.includes('d')) {
          // Formato días: "2d" -> 2 días
          const numValue = timeStr.replace(/[^\d.]/g, '')
          setTimeValue(numValue)
          setTimeUnit('days')
        } else {
          // Formato horas: "2h" o "2" -> 2 horas
          const numValue = timeStr.replace(/[^\d.]/g, '')
          setTimeValue(numValue)
          setTimeUnit('hours')
        }
      }
    } else if (isOpen && !initialData) {
      // Reset form when opening for new task
      setTitle('')
      setDescription('')
      setAssignee('')
      setAssignedToEmployeeId('')
      setPriority('Media')
      setDate('')
      setEstHours('')
      setTimeValue('')
      setTimeUnit('hours')
    }
  }, [isOpen, initialData])

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validar que la fecha no sea anterior a hoy
    if (date) {
      const selectedDate = new Date(date)
      const today = new Date()
      today.setHours(0, 0, 0, 0) // Resetear horas para comparar solo fechas
      
      if (selectedDate < today) {
        alert('No puedes asignar una tarea con fecha anterior a hoy. Por favor selecciona una fecha válida.')
        return
      }
    }
    
    // Validar que el tiempo estimado sea mayor a 0 si se proporciona
    if (timeValue) {
      const numValue = parseFloat(timeValue)
      if (numValue <= 0) {
        alert('El tiempo estimado debe ser mayor a 0. Por favor ingresa un valor válido.')
        return
      }
    }
    
    // Formatear tiempo estimado según unidad seleccionada
    let formattedEstHours = ''
    if (timeValue) {
      formattedEstHours = timeUnit === 'days' ? `${timeValue}d` : `${timeValue}h`
    }
    
    onSubmit({
      title,
      description,
      assignee: assignee || 'Sin asignar',
      assignedToEmployeeId: assignedToEmployeeId || undefined,
      priority,
      date,
      estHours: formattedEstHours
    })
    onClose()
  }
  
  // Manejar cambio de empleado asignado
  const handleEmployeeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedValue = e.target.value
    if (selectedValue) {
      // El valor es "employeeId|employeeName"
      const separatorIndex = selectedValue.indexOf('|')
      if (separatorIndex > 0) {
        const employeeId = selectedValue.substring(0, separatorIndex)
        const employeeName = selectedValue.substring(separatorIndex + 1)
        
        console.log('👤 Empleado seleccionado:', { employeeId, employeeName })
        
        setAssignedToEmployeeId(employeeId)
        setAssignee(employeeName)
      }
    } else {
      setAssignedToEmployeeId('')
      setAssignee('')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-fade-in">
        <div className="flex justify-between items-center p-4 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800">{initialData ? 'Editar Tarea' : 'Nueva Tarea'}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Título</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              placeholder="Ej. Revisar inventario"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none"
              placeholder="Detalles de la tarea..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Asignado a</label>
              <select
                value={assignedToEmployeeId ? `${assignedToEmployeeId}|${assignee}` : ''}
                onChange={handleEmployeeChange}
                disabled={isLoading}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                <option value="">
                  {isLoading ? 'Cargando empleados...' : 'Seleccionar empleado'}
                </option>
                {profiles.map(profile => (
                  <option key={profile.id} value={`${profile.id}|${profile.name}`}>
                    {profile.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prioridad</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              >
                <option value="Alta">Alta</option>
                <option value="Media">Media</option>
                <option value="Baja">Baja</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fecha Límite *</label>
            <input
              type="date"
              required
              value={date}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
            />
            <p className="text-xs text-gray-500 mt-1">No se permiten fechas pasadas</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tiempo Estimado</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                value={timeValue}
                onChange={(e) => setTimeValue(e.target.value)}
                min="0.5"
                step="0.5"
                placeholder="Ej: 2"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              />
              <select
                value={timeUnit}
                onChange={(e) => setTimeUnit(e.target.value as 'hours' | 'days')}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              >
                <option value="hours">Horas</option>
                <option value="days">Días</option>
              </select>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {timeValue && parseFloat(timeValue) > 0 && timeUnit === 'hours' && `≈ ${timeValue} hora${parseFloat(timeValue) !== 1 ? 's' : ''}`}
              {timeValue && parseFloat(timeValue) > 0 && timeUnit === 'days' && `≈ ${timeValue} día${parseFloat(timeValue) !== 1 ? 's' : ''}`}
              {(!timeValue || parseFloat(timeValue) <= 0) && 'Opcional: Tiempo estimado para completar la tarea (mínimo 0.5)'}
            </p>
          </div>

          {/* Mostrar fecha de creación si es edición */}
          {initialData?.createdAt && (
            <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
              <p className="text-xs text-gray-500">
                <span className="font-medium">Creada:</span>{' '}
                {new Date(initialData.createdAt).toLocaleDateString('es-EC', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
          )}

          <div className="pt-2 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors"
            >
              {initialData ? 'Guardar Cambios' : 'Crear Tarea'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreateTaskModal
