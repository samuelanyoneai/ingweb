import { useState, useRef, useEffect } from 'react'
import { Calendar, Clock, User, MoreVertical, Edit2, Trash2, CalendarPlus, Paperclip, Upload, FileText, X, Download } from 'lucide-react'
import type { Task as T, TaskStatus } from '../../store/tasksStore'
import { uploadTaskAttachment, getTaskAttachments, deleteTaskAttachment, type TaskAttachment } from '../../api/tasks'
import { useAppStore } from '../../store/appStore'

// Formatear fecha para mostrar
const formatDate = (dateStr?: string) => {
  if (!dateStr) return '-'
  try {
    const date = new Date(dateStr)
    return date.toLocaleDateString('es-EC', { day: '2-digit', month: 'short', year: 'numeric' })
  } catch {
    return dateStr
  }
}

type Props = {
  task: T
  onChangeStatus: (id: string, status: TaskStatus) => void
  onEdit: (task: T) => void
  onDelete: (id: string) => void
}

// Helper para colores de prioridad
const priorityColor = (p?: string) => {
  switch (p) {
    case 'Alta': return 'text-red-600 bg-red-50 border-red-100'
    case 'Media': return 'text-orange-600 bg-orange-50 border-orange-100'
    case 'Baja': return 'text-green-600 bg-green-50 border-green-100'
    default: return 'text-gray-600 bg-gray-50 border-gray-100'
  }
}

// Tarjeta individual de tarea para el tablero Kanban
const TaskCard = ({ task, onChangeStatus, onEdit, onDelete }: Props) => {
  const { user } = useAppStore()
  const [showMenu, setShowMenu] = useState(false)
  const [showAttachments, setShowAttachments] = useState(false)
  const [attachments, setAttachments] = useState<TaskAttachment[]>([])
  const [loadingAttachments, setLoadingAttachments] = useState(false)
  const [uploadingFile, setUploadingFile] = useState(false)
  const [comment, setComment] = useState('')
  const menuRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Cierra el menú al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Cargar archivos cuando se expande la sección
  useEffect(() => {
    if (showAttachments) {
      loadAttachments()
    }
  }, [showAttachments])

  const loadAttachments = async () => {
    setLoadingAttachments(true)
    try {
      const data = await getTaskAttachments(task.id)
      setAttachments(data)
    } catch (error) {
      console.error('Error al cargar archivos:', error)
    } finally {
      setLoadingAttachments(false)
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user?.employeeId) return

    // Validar tamaño (máximo 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('El archivo es demasiado grande. Máximo 10MB.')
      return
    }

    setUploadingFile(true)
    try {
      await uploadTaskAttachment(
        file,
        task.id,
        user.employeeId,
        user.name,
        comment.trim() || undefined
      )
      setComment('')
      await loadAttachments()
      alert('Archivo subido exitosamente')
    } catch (error: any) {
      console.error('Error al subir archivo:', error)
      alert(`Error al subir archivo: ${error.message}`)
    } finally {
      setUploadingFile(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleDeleteAttachment = async (attachmentId: string) => {
    if (!confirm('¿Eliminar este archivo?')) return

    try {
      await deleteTaskAttachment(attachmentId)
      await loadAttachments()
    } catch (error: any) {
      console.error('Error al eliminar archivo:', error)
      alert(`Error al eliminar archivo: ${error.message}`)
    }
  }

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return ''
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  // Permisos
  const isAdmin = ['SuperAdmin', 'AdminRRHH', 'Manager'].includes(user?.role || '')
  const isAssignedEmployee = user?.employeeId === task.assignedToEmployeeId
  const canUploadFiles = isAssignedEmployee && (task.status === 'En Progreso' || task.status === 'Iniciada') // Solo empleado asignado puede subir archivos cuando está en progreso
  const canEditOrDelete = isAdmin // Solo administradores pueden editar/eliminar tareas
  const canSeeAttachments = isAdmin || (task.status === 'En Progreso' || task.status === 'Iniciada') // Admins ven siempre, empleados solo en progreso
  const canDeleteAttachments = isAdmin // Solo administradores pueden eliminar archivos

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow group relative">
      
      {/* Header: Priority & Options */}
      <div className="flex justify-between items-start mb-3">
        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${priorityColor(task.priority)}`}>
          {task.priority}
        </span>
        {canEditOrDelete && (
          <div className="relative" ref={menuRef}>
            <button 
              onClick={() => setShowMenu(!showMenu)}
              className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition-colors"
            >
              <MoreVertical size={16} />
            </button>
            
            {showMenu && (
              <div className="absolute right-0 mt-1 w-32 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-10 animate-fade-in">
                <button
                  onClick={() => {
                    onEdit(task)
                    setShowMenu(false)
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center"
                >
                  <Edit2 size={14} className="mr-2" />
                  Editar
                </button>
                <button
                  onClick={() => {
                    onDelete(task.id)
                    setShowMenu(false)
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center"
                >
                  <Trash2 size={14} className="mr-2" />
                  Eliminar
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Title & Description */}
      <h3 className="text-base font-bold text-gray-800 mb-1 leading-tight">
        {task.title}
      </h3>
      <p className="text-sm text-gray-500 line-clamp-2 mb-4">
        {task.description}
      </p>

      {/* Meta Info */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center text-xs text-gray-500">
          <User size={14} className="mr-2 text-gray-400" />
          <span className="truncate">{task.assignee || 'Sin asignar'}</span>
        </div>
        <div className="flex items-center text-xs text-gray-500">
          <CalendarPlus size={14} className="mr-2 text-gray-400" />
          <span>Creada: {formatDate(task.createdAt)}</span>
        </div>
        <div className="flex items-center text-xs text-gray-500">
          <Calendar size={14} className="mr-2 text-red-400" />
          <span className="text-red-600 font-medium">Límite: {formatDate(task.date)}</span>
        </div>
        {task.estHours && (
          <div className="flex items-center text-xs text-gray-500">
            <Clock size={14} className="mr-2 text-gray-400" />
            <span>{task.estHours}</span>
          </div>
        )}
      </div>

      {/* Footer: Status Selector & Attachments */}
      <div className="pt-3 border-t border-gray-100 space-y-2">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <select
              value={task.status}
              onChange={(e) => {
                // Si la tarea está completada y el usuario es empleado, no permitir cambiar el estado
                if (task.status === 'Completada' && !isAdmin) {
                  alert('Solo los administradores pueden cambiar el estado de tareas completadas')
                  return
                }
                onChangeStatus(task.id, e.target.value as TaskStatus)
              }}
              disabled={task.status === 'Completada' && !isAdmin}
              className={`w-full appearance-none bg-gray-50 border border-gray-200 text-gray-700 text-xs rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors ${
                task.status === 'Completada' && !isAdmin 
                  ? 'cursor-not-allowed opacity-60' 
                  : 'cursor-pointer hover:bg-gray-100'
              }`}
              title={task.status === 'Completada' && !isAdmin ? 'Solo administradores pueden modificar tareas completadas' : ''}
            >
              <option value="Pendiente">Pendiente</option>
              <option value="Iniciada">Iniciada</option>
              <option value="En Progreso">En Progreso</option>
              <option value="Completada">Completada</option>
              <option value="Cancelada">Cancelada</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
            </div>
          </div>
          
          {/* Botón de archivos - Empleados: solo en progreso, Admins: siempre */}
          {canSeeAttachments && (
            <button
              onClick={() => setShowAttachments(!showAttachments)}
              className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors relative"
              title={isAdmin ? "Ver archivos de avance" : "Ver/Subir archivos"}
            >
              <Paperclip size={16} />
              {attachments.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                  {attachments.length}
                </span>
              )}
            </button>
          )}
        </div>

        {/* Sección de Archivos Expandible */}
        {showAttachments && (
          <div className="bg-gray-50 rounded-lg p-3 space-y-3 border border-gray-200">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-gray-700 flex items-center">
                <Paperclip size={14} className="mr-1" />
                Archivos de Avance ({attachments.length})
              </h4>
              <button
                onClick={() => setShowAttachments(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={14} />
              </button>
            </div>

            {/* Lista de archivos */}
            {loadingAttachments ? (
              <div className="text-xs text-gray-500 text-center py-2">Cargando archivos...</div>
            ) : attachments.length === 0 ? (
              <div className="text-xs text-gray-400 text-center py-2">No hay archivos adjuntos</div>
            ) : (
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {attachments.map((att) => (
                  <div key={att.id} className="bg-white rounded p-2 flex items-start justify-between text-xs border border-gray-200">
                    <div className="flex items-start gap-2 flex-1 min-w-0">
                      <FileText size={14} className="text-blue-600 flex-shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <a
                          href={att.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline block truncate font-medium"
                        >
                          {att.file_name}
                        </a>
                        <p className="text-gray-500 text-[10px]">
                          {att.uploaded_by_name} • {formatFileSize(att.file_size)}
                        </p>
                        {att.comment && (
                          <p className="text-gray-600 text-[10px] mt-1 italic">"{att.comment}"</p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1 flex-shrink-0">
                      <a
                        href={att.file_url}
                        download
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                        title="Descargar"
                      >
                        <Download size={12} />
                      </a>
                      {canDeleteAttachments && (
                        <button
                          onClick={() => handleDeleteAttachment(att.id)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded"
                          title="Eliminar"
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Formulario de subida */}
            {canUploadFiles && (
              <div className="pt-2 border-t border-gray-200 space-y-2">
                <input
                  type="text"
                  placeholder="Comentario sobre el avance (opcional)"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full text-xs px-2 py-1.5 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileUpload}
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.xlsx,.xls"
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingFile}
                  className="w-full flex items-center justify-center gap-2 text-xs bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Upload size={14} />
                  {uploadingFile ? 'Subiendo...' : 'Subir Archivo de Avance'}
                </button>
                <p className="text-[10px] text-gray-500 text-center">
                  PDF, DOC, DOCX, JPG, PNG, XLS, XLSX (máx 10MB)
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default TaskCard
