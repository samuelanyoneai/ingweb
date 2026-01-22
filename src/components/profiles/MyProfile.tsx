import { useEffect, useState, useRef } from 'react'
import { useAppStore } from '../../store/appStore'
import { Mail, Briefcase, Calendar, MapPin, Phone, Edit2, Camera, Building2, Loader } from 'lucide-react'
import { getMyCompleteProfile, updateMyProfile, uploadProfilePicture, type Employee } from '../../api/employees'

const MyProfile = () => {
    const { user, updateUser } = useAppStore()
    const [employee, setEmployee] = useState<Employee | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [isEditModalOpen, setIsEditModalOpen] = useState(false)
    const [isUploading, setIsUploading] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Estado del formulario de edición
    const [editForm, setEditForm] = useState({
        phone: '',
        bio: ''
    })

    // Cargar datos del perfil al montar el componente
    useEffect(() => {
        loadProfile()
    }, [user?.employeeId])

    const loadProfile = async () => {
        if (!user?.employeeId) {
            setIsLoading(false)
            return
        }

        try {
            setIsLoading(true)
            const data = await getMyCompleteProfile(user.employeeId)
            setEmployee(data)
            
            // Inicializar formulario con datos actuales
            setEditForm({
                phone: data.phone || '',
                bio: data.bio || ''
            })
        } catch (error) {
            console.error('Error al cargar perfil:', error)
        } finally {
            setIsLoading(false)
        }
    }

    // Manejar clic en el botón de editar perfil
    const handleEditClick = () => {
        setIsEditModalOpen(true)
    }

    // Guardar cambios del perfil
    const handleSaveProfile = async () => {
        if (!user?.employeeId) return

        // Validar teléfono si está presente (10 dígitos)
        if (editForm.phone.trim()) {
            if (editForm.phone.trim().length !== 10) {
                alert('El teléfono debe tener exactamente 10 dígitos')
                return
            }
            if (!/^\d+$/.test(editForm.phone.trim())) {
                alert('El teléfono debe contener solo dígitos')
                return
            }
        }

        try {
            const updated = await updateMyProfile(user.employeeId, {
                phone: editForm.phone,
                bio: editForm.bio
            })
            setEmployee(updated)
            setIsEditModalOpen(false)
        } catch (error) {
            console.error('Error al actualizar perfil:', error)
            alert('Error al actualizar el perfil')
        }
    }

    // Manejar cambio de foto de perfil
    const handleProfilePictureChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file || !user?.employeeId) return

        // Validar tamaño (máx 5MB)
        if (file.size > 5 * 1024 * 1024) {
            alert('La imagen no debe superar los 5MB')
            return
        }

        // Validar tipo
        if (!file.type.startsWith('image/')) {
            alert('El archivo debe ser una imagen')
            return
        }

        try {
            setIsUploading(true)
            const publicUrl = await uploadProfilePicture(file, user.employeeId)
            
            // Actualizar perfil con nueva URL
            const updated = await updateMyProfile(user.employeeId, {
                profilePictureUrl: publicUrl
            })
            setEmployee(updated)
            
            // Actualizar el avatar en el store global
            updateUser({ avatarUrl: publicUrl })
        } catch (error) {
            console.error('Error al subir foto:', error)
            alert('Error al subir la foto de perfil')
        } finally {
            setIsUploading(false)
        }
    }

    // Formatear fecha
    const formatDate = (dateString: string) => {
        const date = new Date(dateString)
        return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader className="animate-spin text-blue-600" size={32} />
            </div>
        )
    }

    return (
        <div className="max-w-4xl mx-auto">
            {/* Header del Perfil */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
                <div className="h-32 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
                <div className="px-6 pb-6">
                    <div className="relative flex justify-between items-end -mt-12 mb-4">
                        <div className="flex items-end">
                            <div className="relative w-24 h-24 bg-white rounded-full p-1 shadow-md">
                                <div className="w-full h-full bg-gray-200 rounded-full flex items-center justify-center text-2xl font-bold text-gray-500 overflow-hidden">
                                    {employee?.profile_picture_url ? (
                                        <img 
                                            src={employee.profile_picture_url} 
                                            alt={user?.name} 
                                            className="w-full h-full object-cover" 
                                        />
                                    ) : (
                                        <span>{user?.name?.charAt(0)}</span>
                                    )}
                                </div>
                                {/* Botón para cambiar foto */}
                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={isUploading}
                                    className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full shadow-lg hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {isUploading ? (
                                        <Loader size={14} className="animate-spin" />
                                    ) : (
                                        <Camera size={14} />
                                    )}
                                </button>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleProfilePictureChange}
                                    className="hidden"
                                />
                            </div>
                            <div className="ml-4 mb-1">
                                <h1 className="text-2xl font-bold text-gray-900">{user?.name}</h1>
                                <p className="text-gray-500 font-medium">{employee?.job_title || user?.role}</p>
                            </div>
                        </div>
                        <button 
                            onClick={handleEditClick}
                            className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium text-sm hover:bg-gray-50 shadow-sm flex items-center gap-2"
                        >
                            <Edit2 size={16} />
                            Editar Perfil
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                        <div className="flex items-center text-gray-600">
                            <Mail size={18} className="mr-2 text-gray-400" />
                            <span className="text-sm">{user?.email}</span>
                        </div>
                        <div className="flex items-center text-gray-600">
                            <Briefcase size={18} className="mr-2 text-gray-400" />
                            <span className="text-sm">{employee?.department?.name || 'Sin departamento'}</span>
                        </div>
                        <div className="flex items-center text-gray-600">
                            <Building2 size={18} className="mr-2 text-gray-400" />
                            <span className="text-sm">{employee?.company?.name || user?.companyName || 'Sin empresa'}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Columna Izquierda */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h3 className="font-semibold text-gray-800 mb-4">Información Personal</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="text-xs text-gray-400 uppercase font-semibold">Teléfono</label>
                                <div className="flex items-center mt-1 text-gray-700">
                                    <Phone size={16} className="mr-2" />
                                    {employee?.phone || 'No especificado'}
                                </div>
                            </div>
                            <div>
                                <label className="text-xs text-gray-400 uppercase font-semibold">Email Personal</label>
                                <div className="flex items-center mt-1 text-gray-700">
                                    <Mail size={16} className="mr-2" />
                                    <span className="text-sm">{employee?.email_personal || 'No especificado'}</span>
                                </div>
                            </div>
                            <div>
                                <label className="text-xs text-gray-400 uppercase font-semibold">Fecha de Ingreso</label>
                                <div className="flex items-center mt-1 text-gray-700">
                                    <Calendar size={16} className="mr-2" />
                                    {employee?.hire_date ? formatDate(employee.hire_date) : 'No especificado'}
                                </div>
                            </div>
                            <div>
                                <label className="text-xs text-gray-400 uppercase font-semibold">Código de Empleado</label>
                                <div className="mt-1 text-gray-700 font-mono text-sm">
                                    {employee?.employee_code || 'N/A'}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Columna Derecha (Principal) */}
                <div className="md:col-span-2 space-y-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h3 className="font-semibold text-gray-800 mb-3">Sobre Mí</h3>
                        <p className="text-gray-600 leading-relaxed">
                            {employee?.bio || 'Aún no has agregado una biografía. Haz clic en "Editar Perfil" para agregar información sobre ti.'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Modal de Edición */}
            {isEditModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4">
                        <div className="p-6 border-b border-gray-200">
                            <h2 className="text-xl font-bold text-gray-900">Editar Perfil</h2>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Teléfono
                                </label>
                                <input
                                    type="tel"
                                    value={editForm.phone}
                                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                                    maxLength={10}
                                    pattern="[0-9]{10}"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="0999999999"
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    10 dígitos numéricos (ej: 0999999999)
                                </p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Sobre Mí
                                </label>
                                <textarea
                                    value={editForm.bio}
                                    onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                                    rows={4}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                    placeholder="Cuéntanos un poco sobre ti..."
                                />
                            </div>
                        </div>
                        <div className="p-6 border-t border-gray-200 flex gap-3">
                            <button
                                onClick={() => setIsEditModalOpen(false)}
                                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleSaveProfile}
                                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                            >
                                Guardar Cambios
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default MyProfile
