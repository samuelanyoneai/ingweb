import { useState, useEffect, useRef } from 'react'
import { useAppStore } from '../store/appStore'
import usePermissionsStore from '../store/permissionsStore'
import { Check, X, Clock, Plus, Upload, FileText, Trash2, ExternalLink, AlertCircle } from 'lucide-react'
import { getDocumentRequirement, uploadRequestDocument, type DocumentRequirement } from '../api/requests'

const PermissionsPage = () => {
  const { user } = useAppStore()
  const {
    requests,
    requestTypes,
    loading,
    error,
    loadRequestTypes,
    loadEmployeeRequests,
    loadAllRequests,
    createRequest,
    approveRequest,
    rejectRequest,
    clearError,
  } = usePermissionsStore()

  const [showForm, setShowForm] = useState(false)

  // Form states
  const [selectedTypeId, setSelectedTypeId] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [reason, setReason] = useState('')
  
  // Document upload states
  const [attachedFile, setAttachedFile] = useState<File | null>(null)
  const [uploadingFile, setUploadingFile] = useState(false)
  const [documentRequirement, setDocumentRequirement] = useState<DocumentRequirement | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const isApprover = user?.role === 'Manager' || user?.role === 'AdminRRHH' || user?.role === 'SuperAdmin'
  const isEmployee = user?.role === 'Empleado'

  useEffect(() => {
    if (user?.companyId) {
      loadRequestTypes(user.companyId)
      
      if (user?.employeeId) {
        if (isApprover) {
          loadAllRequests(user.companyId) // Managers ven todas las solicitudes
        } else {
          loadEmployeeRequests(user.employeeId, user.companyId) // Empleados ven solo las suyas
        }
      }
    }
  }, [user])

  useEffect(() => {
    if (requestTypes.length > 0 && !selectedTypeId) {
      setSelectedTypeId(requestTypes[0].id)
    }
  }, [requestTypes])

  // Actualizar requisito de documento cuando cambia el tipo seleccionado
  useEffect(() => {
    if (selectedTypeId && requestTypes.length > 0) {
      const selectedType = requestTypes.find(t => t.id === selectedTypeId)
      if (selectedType) {
        const requirement = getDocumentRequirement(selectedType.code)
        setDocumentRequirement(requirement)
        // Limpiar archivo si el nuevo tipo no lo requiere
        if (!requirement.required && !requirement.conditional) {
          setAttachedFile(null)
        }
      }
    }
  }, [selectedTypeId, requestTypes])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user?.employeeId || !user?.companyId) return

    // Validar que las fechas no sean anteriores a hoy
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    if (startDate) {
      const selectedStartDate = new Date(startDate)
      if (selectedStartDate < today) {
        alert('La fecha de inicio no puede ser anterior a hoy. Por favor selecciona una fecha válida.')
        return
      }
    }

    if (endDate) {
      const selectedEndDate = new Date(endDate)
      if (selectedEndDate < today) {
        alert('La fecha de fin no puede ser anterior a hoy. Por favor selecciona una fecha válida.')
        return
      }
    }

    // Validar que la fecha de fin no sea anterior a la fecha de inicio
    if (startDate && endDate) {
      const start = new Date(startDate)
      const end = new Date(endDate)
      if (end < start) {
        alert('La fecha de fin no puede ser anterior a la fecha de inicio.')
        return
      }
    }

    // Validar documento obligatorio
    const selectedType = requestTypes.find(t => t.id === selectedTypeId)
    if (selectedType && documentRequirement?.required && !attachedFile) {
      alert('Este tipo de solicitud requiere un documento adjunto obligatorio.')
      return
    }

    try {
      let attachmentUrl: string | undefined

      // Subir documento si existe
      if (attachedFile && selectedType) {
        setUploadingFile(true)
        try {
          attachmentUrl = await uploadRequestDocument(
            attachedFile,
            user.employeeId,
            selectedType.code
          )
        } catch (uploadError) {
          console.error('Error al subir documento:', uploadError)
          alert('Error al subir el documento. Intenta de nuevo.')
          setUploadingFile(false)
          return
        }
        setUploadingFile(false)
      }

      await createRequest({
        employee_id: user.employeeId,
        request_type_id: selectedTypeId,
        start_date: startDate,
        end_date: endDate,
        reason: reason || undefined,
        attachment_url: attachmentUrl,
      }, user.companyId)
      setShowForm(false)
      // Reset form
      setReason('')
      setStartDate('')
      setEndDate('')
      setAttachedFile(null)
    } catch (err) {
      console.error('Error al crear solicitud:', err)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validar tamaño (máximo 10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert('El archivo es demasiado grande. Máximo 10MB.')
        return
      }
      setAttachedFile(file)
    }
  }

  const handleRemoveFile = () => {
    setAttachedFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleApprove = async (requestId: string) => {
    if (!user?.id || !user?.companyId) return
    try {
      await approveRequest(requestId, user.id, user.companyId)
    } catch (err) {
      console.error('Error al aprobar solicitud:', err)
    }
  }

  const handleReject = async (requestId: string) => {
    if (!user?.id || !user?.companyId) return
    const reason = prompt('Motivo del rechazo (opcional):')
    try {
      await rejectRequest(requestId, user.id, user.companyId, reason || undefined)
    } catch (err) {
      console.error('Error al rechazar solicitud:', err)
    }
  }

  const statusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-yellow-100 text-yellow-800'
    }
  }

  const statusLabel = (status: string) => {
    switch (status) {
      case 'approved':
        return 'Aprobado'
      case 'rejected':
        return 'Rechazado'
      case 'pending':
        return 'Pendiente'
      default:
        return status
    }
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Gestión de Permisos</h1>
          <p className="text-gray-600">Solicita y gestiona permisos laborales</p>
        </div>
        {isEmployee && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-primary-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-primary-700 transition-colors"
          >
            <Plus size={20} className="mr-2" />
            Solicitar Permiso
          </button>
        )}
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex justify-between items-center">
          <span>{error}</span>
          <button onClick={clearError} className="text-red-600 hover:text-red-800">
            <X size={20} />
          </button>
        </div>
      )}

      {/* Formulario de Solicitud (Solo Empleados) */}
      {showForm && isEmployee && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 animate-fade-in">
          <h2 className="text-lg font-semibold mb-4">Nueva Solicitud</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tipo de Permiso
              </label>
              <select
                value={selectedTypeId}
                onChange={(e) => setSelectedTypeId(e.target.value)}
                className="w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                required
              >
                {requestTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Motivo</label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                placeholder="Describe brevemente el motivo"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fecha Inicio *
              </label>
              <input
                type="date"
                required
                value={startDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
              />
              <p className="text-xs text-gray-500 mt-1">No se permiten fechas pasadas</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fecha Fin *</label>
              <input
                type="date"
                required
                value={endDate}
                min={startDate || new Date().toISOString().split('T')[0]}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
              />
              <p className="text-xs text-gray-500 mt-1">Debe ser igual o posterior a la fecha de inicio</p>
            </div>

            {/* Sección de Documento Adjunto */}
            {documentRequirement && (documentRequirement.required || documentRequirement.conditional) && (
              <div className="md:col-span-2 mt-2">
                <div className={`p-4 rounded-lg border-2 border-dashed ${
                  documentRequirement.required 
                    ? 'border-red-300 bg-red-50' 
                    : 'border-gray-300 bg-gray-50'
                }`}>
                  <div className="flex items-start gap-3 mb-3">
                    {documentRequirement.required ? (
                      <AlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={20} />
                    ) : (
                      <FileText className="text-gray-500 flex-shrink-0 mt-0.5" size={20} />
                    )}
                    <div>
                      <h4 className={`font-medium ${documentRequirement.required ? 'text-red-800' : 'text-gray-800'}`}>
                        {documentRequirement.label} {documentRequirement.required && <span className="text-red-600">*</span>}
                        {documentRequirement.conditional && <span className="text-gray-500 text-sm ml-1">(opcional)</span>}
                      </h4>
                      <p className="text-sm text-gray-600 mt-1">
                        {documentRequirement.description}
                      </p>
                    </div>
                  </div>

                  {/* Tipos de documento aceptados */}
                  <div className="mb-4">
                    <p className="text-xs font-medium text-gray-500 mb-2">Subir uno de estos documentos:</p>
                    <div className="flex flex-wrap gap-2">
                      {documentRequirement.acceptedTypes.map((type, index) => (
                        <span 
                          key={index}
                          className="text-xs bg-white border border-gray-200 text-gray-700 px-2 py-1 rounded-full"
                        >
                          📄 {type}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Área de subida */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleFileChange}
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    className="hidden"
                  />

                  {!attachedFile ? (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full flex items-center justify-center gap-2 py-4 px-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-primary-400 hover:text-primary-600 hover:bg-primary-50 transition-colors"
                    >
                      <Upload size={20} />
                      <span>Haz clic para subir un archivo</span>
                    </button>
                  ) : (
                    <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-green-200">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                          <FileText size={20} className="text-green-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-800 truncate max-w-[200px]">
                            {attachedFile.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {(attachedFile.size / 1024).toFixed(1)} KB
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleRemoveFile}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Eliminar archivo"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  )}

                  <p className="text-xs text-gray-500 mt-2">
                    Formatos aceptados: PDF, DOC, DOCX, JPG, PNG. Máximo 10MB.
                  </p>
                </div>
              </div>
            )}

            <div className="md:col-span-2 flex justify-end space-x-3 mt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading || uploadingFile}
                className="px-4 py-2 text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50"
              >
                {uploadingFile ? 'Subiendo documento...' : loading ? 'Enviando...' : 'Enviar Solicitud'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de Solicitudes */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h3 className="font-semibold text-gray-700">
            {isApprover ? 'Solicitudes Pendientes e Historial' : 'Mis Solicitudes'}
          </h3>
        </div>

        {loading && requests.length === 0 ? (
          <div className="p-8 text-center text-gray-500">Cargando solicitudes...</div>
        ) : requests.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No hay solicitudes registradas.
          </div>
        ) : (
          <div className="overflow-x-auto">
            {/* VISTA MÓVIL: Tarjetas */}
            <div className="md:hidden space-y-4 p-4">
              {requests.map((req) => (
                <div key={req.id} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="font-semibold text-gray-900 block">
                        {req.employee
                          ? `${req.employee.first_name} ${req.employee.last_name}`
                          : 'N/A'}
                      </span>
                      <span className="text-xs text-gray-500">
                        {formatDate(req.created_at)}
                      </span>
                    </div>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusColor(req.status)}`}>
                      {statusLabel(req.status)}
                    </span>
                  </div>

                  <div className="mb-3">
                    <div className="text-sm font-medium text-gray-800">
                      {req.request_type?.name || 'N/A'}
                    </div>
                    <div className="text-sm text-gray-600">{req.reason || 'Sin motivo'}</div>
                  </div>

                  <div className="flex items-center text-sm text-gray-500 mb-3 bg-gray-50 p-2 rounded">
                    <Clock size={16} className="mr-2" />
                    <span>
                      {formatDate(req.start_date)} - {formatDate(req.end_date)}
                    </span>
                  </div>

                  {/* Documento adjunto */}
                  {req.attachment_url && (
                    <a
                      href={req.attachment_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-primary-600 bg-primary-50 hover:bg-primary-100 p-2 rounded-lg mb-4 transition-colors"
                    >
                      <FileText size={16} />
                      <span>Ver documento adjunto</span>
                      <ExternalLink size={14} className="ml-auto" />
                    </a>
                  )}

                  {isApprover && req.status === 'pending' && (
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => handleApprove(req.id)}
                        disabled={loading}
                        className="flex-1 bg-green-50 text-green-700 py-2 rounded-lg text-sm font-medium hover:bg-green-100 flex justify-center items-center disabled:opacity-50"
                      >
                        <Check size={16} className="mr-1" /> Aprobar
                      </button>
                      <button
                        onClick={() => handleReject(req.id)}
                        disabled={loading}
                        className="flex-1 bg-red-50 text-red-700 py-2 rounded-lg text-sm font-medium hover:bg-red-100 flex justify-center items-center disabled:opacity-50"
                      >
                        <X size={16} className="mr-1" /> Rechazar
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* VISTA ESCRITORIO: Tabla */}
            <table className="min-w-full divide-y divide-gray-200 hidden md:table">
                <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Empleado
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tipo / Motivo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Fechas
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Documento
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Estado
                  </th>
                  {isApprover && (
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {requests.map((req) => (
                  <tr key={req.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {req.employee
                          ? `${req.employee.first_name} ${req.employee.last_name}`
                          : 'N/A'}
                      </div>
                      <div className="text-xs text-gray-500">
                        {formatDate(req.created_at)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 font-medium">
                        {req.request_type?.name || 'N/A'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {req.reason || 'Sin motivo'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div>Desde: {formatDate(req.start_date)}</div>
                      <div>Hasta: {formatDate(req.end_date)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {req.attachment_url ? (
                        <a
                          href={req.attachment_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-800 bg-primary-50 hover:bg-primary-100 px-2 py-1 rounded transition-colors"
                        >
                          <FileText size={14} />
                          <span>Ver</span>
                          <ExternalLink size={12} />
                        </a>
                      ) : (
                        <span className="text-gray-400 text-xs">Sin adjunto</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColor(req.status)}`}
                      >
                        {statusLabel(req.status)}
                      </span>
                    </td>
                    {isApprover && (
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        {req.status === 'pending' && (
                          <div className="flex justify-end space-x-2">
                            <button
                              onClick={() => handleApprove(req.id)}
                              disabled={loading}
                              className="text-green-600 hover:text-green-900 bg-green-50 p-1 rounded disabled:opacity-50"
                              title="Aprobar"
                            >
                              <Check size={18} />
                            </button>
                            <button
                              onClick={() => handleReject(req.id)}
                              disabled={loading}
                              className="text-red-600 hover:text-red-900 bg-red-50 p-1 rounded disabled:opacity-50"
                              title="Rechazar"
                            >
                              <X size={18} />
                            </button>
                          </div>
                        )}
                        {req.status !== 'pending' && (
                          <span className="text-gray-400 text-xs">Procesado</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default PermissionsPage
