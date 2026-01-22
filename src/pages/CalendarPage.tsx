import { useState, useEffect } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'
import { Plus, X, Bell, CheckSquare, Calendar as CalendarIcon, Clock } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import { getEmployeeReminders, createReminder, deleteReminder, toggleReminderCompletion, type Reminder } from '../api/reminders'
import { getAllTasks, type Task } from '../api/tasks'
import { getAllRequests, type Request } from '../api/requests'

type CalendarEvent = {
  id: string
  title: string
  start: string
  end?: string
  backgroundColor: string
  borderColor: string
  extendedProps: {
    type: 'reminder' | 'task' | 'request'
    data: Reminder | Task | Request
    description?: string
  }
}

const CalendarPage = () => {
  const { user } = useAppStore()
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [loading, setLoading] = useState(true)
  
  // Modal para crear recordatorio
  const [showReminderModal, setShowReminderModal] = useState(false)
  const [selectedDate, setSelectedDate] = useState('')
  const [reminderTitle, setReminderTitle] = useState('')
  const [reminderDescription, setReminderDescription] = useState('')
  const [reminderTime, setReminderTime] = useState('')
  const [reminderColor, setReminderColor] = useState('#10b981')
  
  // Modal para ver detalles
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)

  // Cargar todos los eventos del calendario
  const loadCalendarEvents = async () => {
    if (!user?.employeeId || !user?.companyId) return

    setLoading(true)
    try {
      // 1. Cargar recordatorios del empleado
      const reminders = await getEmployeeReminders(user.employeeId, user.companyId)
      
      // 2. Cargar tareas de la empresa
      const tasks = await getAllTasks(user.companyId)
      
      // 3. Cargar permisos de la empresa
      const requests = await getAllRequests(user.companyId)

      // Convertir recordatorios a eventos
      const reminderEvents: CalendarEvent[] = reminders.map((reminder) => ({
        id: `reminder-${reminder.id}`,
        title: `📌 ${reminder.title}`,
        start: reminder.reminder_date,
        backgroundColor: reminder.color,
        borderColor: reminder.color,
        extendedProps: {
          type: 'reminder',
          data: reminder,
          description: reminder.description || undefined
        }
      }))

      // Convertir tareas a eventos (solo las asignadas al usuario actual)
      const taskEvents: CalendarEvent[] = tasks
        .filter((task: any) => task.assigned_to_employee_id === user.employeeId && task.due_date)
        .map((task: any) => ({
          id: `task-${task.id}`,
          title: `✓ ${task.title}`,
          start: task.due_date,
          backgroundColor: task.status === 'Completada' ? '#22c55e' : '#f59e0b',
          borderColor: task.status === 'Completada' ? '#22c55e' : '#f59e0b',
          extendedProps: {
            type: 'task',
            data: task,
            description: task.description || undefined
          }
        }))

      // Convertir permisos a eventos (solo los del usuario actual)
      const requestEvents: CalendarEvent[] = requests
        .filter((request: any) => request.employee_id === user.employeeId)
        .map((request: any) => {
          const start = request.start_date
          const end = request.end_date
          const color = request.status === 'approved' ? '#3b82f6' : 
                       request.status === 'rejected' ? '#ef4444' : '#6b7280'
          
          return {
            id: `request-${request.id}`,
            title: `📅 ${request.request_type?.name || 'Permiso'}`,
            start: start,
            end: end,
            backgroundColor: color,
            borderColor: color,
            extendedProps: {
              type: 'request',
              data: request,
              description: request.reason || undefined
            }
          }
        })

      setEvents([...reminderEvents, ...taskEvents, ...requestEvents])
    } catch (error) {
      console.error('Error al cargar eventos del calendario:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCalendarEvents()
  }, [user?.employeeId, user?.companyId])

  // Manejar clic en una fecha (crear recordatorio)
  const handleDateClick = (arg: { dateStr: string }) => {
    setSelectedDate(arg.dateStr)
    setShowReminderModal(true)
  }

  // Manejar clic en un evento (ver detalles)
  const handleEventClick = (clickInfo: any) => {
    const event = events.find(e => e.id === clickInfo.event.id)
    if (event) {
      setSelectedEvent(event)
      setShowDetailsModal(true)
    }
  }

  // Crear recordatorio
  const handleCreateReminder = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user?.employeeId || !user?.companyId || !reminderTitle.trim()) return

    try {
      await createReminder(user.employeeId, user.companyId, {
        title: reminderTitle,
        description: reminderDescription || undefined,
        reminder_date: selectedDate,
        reminder_time: reminderTime || undefined,
        color: reminderColor
      })

      // Recargar eventos
      await loadCalendarEvents()
      
      // Cerrar modal y limpiar
      setShowReminderModal(false)
      setReminderTitle('')
      setReminderDescription('')
      setReminderTime('')
      setReminderColor('#10b981')
    } catch (error: any) {
      console.error('Error al crear recordatorio:', error)
      alert('Error al crear recordatorio: ' + error.message)
    }
  }

  // Eliminar recordatorio
  const handleDeleteReminder = async (reminderId: string) => {
    if (!user?.employeeId) return
    if (!confirm('¿Eliminar este recordatorio?')) return

    try {
      await deleteReminder(reminderId, user.employeeId)
      await loadCalendarEvents()
      setShowDetailsModal(false)
    } catch (error: any) {
      console.error('Error al eliminar recordatorio:', error)
      alert('Error al eliminar recordatorio: ' + error.message)
    }
  }

  return (
    <div className="flex flex-col space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Mi Calendario</h1>
          <p className="mt-2 text-gray-600">
            Recordatorios personales, tareas asignadas y permisos
          </p>
        </div>
        <button
          onClick={() => {
            setSelectedDate(new Date().toISOString().split('T')[0])
            setShowReminderModal(true)
          }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={20} />
          Nuevo Recordatorio
        </button>
      </div>

      {/* Leyenda */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
        <div className="flex flex-wrap gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#10b981' }}></div>
            <span>📌 Recordatorios</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-yellow-500"></div>
            <span>✓ Tareas Pendientes</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-green-500"></div>
            <span>✓ Tareas Completadas</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-blue-500"></div>
            <span>📅 Permisos Aprobados</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-gray-500"></div>
            <span>📅 Permisos Pendientes</span>
          </div>
        </div>
      </div>

      {/* Calendario */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 h-[70vh] min-h-[500px]">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-gray-500">Cargando calendario...</div>
          </div>
        ) : (
          <FullCalendar
            plugins={[dayGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            weekends={true}
            events={events}
            dateClick={handleDateClick}
            eventClick={handleEventClick}
            locale="es"
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,dayGridWeek'
            }}
            height="100%"
            eventDisplay="block"
          />
        )}
      </div>

      {/* Modal: Crear Recordatorio */}
      {showReminderModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <Bell size={24} className="text-blue-600" />
                Nuevo Recordatorio
              </h2>
              <button
                onClick={() => setShowReminderModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleCreateReminder} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fecha
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Título *
                </label>
                <input
                  type="text"
                  value={reminderTitle}
                  onChange={(e) => setReminderTitle(e.target.value)}
                  placeholder="Ej: Reunión con cliente"
                  required
                  maxLength={200}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descripción (opcional)
                </label>
                <textarea
                  value={reminderDescription}
                  onChange={(e) => setReminderDescription(e.target.value)}
                  placeholder="Detalles adicionales..."
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Hora (opcional)
                </label>
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Color
                </label>
                <div className="flex gap-2">
                  {['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#6b7280'].map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setReminderColor(color)}
                      className={`w-10 h-10 rounded-lg border-2 ${reminderColor === color ? 'border-gray-900' : 'border-gray-200'}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowReminderModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Crear Recordatorio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Detalles del Evento */}
      {showDetailsModal && selectedEvent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-bold text-gray-800">Detalles</h2>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">{selectedEvent.title}</h3>
                <p className="text-sm text-gray-500 mt-1">
                  {new Date(selectedEvent.start).toLocaleDateString('es-EC', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>

              {selectedEvent.extendedProps.description && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">Descripción:</p>
                  <p className="text-sm text-gray-600">{selectedEvent.extendedProps.description}</p>
                </div>
              )}

              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">Tipo:</p>
                <div className="flex items-center gap-2">
                  <div
                    className="w-4 h-4 rounded"
                    style={{ backgroundColor: selectedEvent.backgroundColor }}
                  ></div>
                  <span className="text-sm text-gray-600">
                    {selectedEvent.extendedProps.type === 'reminder' && '📌 Recordatorio'}
                    {selectedEvent.extendedProps.type === 'task' && '✓ Tarea'}
                    {selectedEvent.extendedProps.type === 'request' && '📅 Permiso'}
                  </span>
                </div>
              </div>

              {selectedEvent.extendedProps.type === 'reminder' && (
                <button
                  onClick={() => handleDeleteReminder((selectedEvent.extendedProps.data as Reminder).id)}
                  className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Eliminar Recordatorio
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CalendarPage