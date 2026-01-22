import { useState, useRef, useEffect } from 'react'
import { Bell } from 'lucide-react'

const NotificationsMenu = () => {
    const [isOpen, setIsOpen] = useState(false)
    const menuRef = useRef<HTMLDivElement>(null)

    const notifications = [
        {
            id: 1,
            title: 'Nueva tarea asignada',
            message: 'Se te ha asignado "Revisión de diseño"',
            time: 'Hace 5 min',
            read: false,
        },
        {
            id: 2,
            title: 'Reunión de equipo',
            message: 'Recordatorio: Daily meeting en 15 min',
            time: 'Hace 1 hora',
            read: false,
        },
        {
            id: 3,
            title: 'Proyecto completado',
            message: 'El proyecto "Website Corporativo" ha finalizado',
            time: 'Hace 2 horas',
            read: true,
        },
    ]

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [])

    const unreadCount = notifications.filter(n => !n.read).length

    return (
        <div className="relative" ref={menuRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="text-gray-600 hover:text-gray-900 relative p-1 rounded-full hover:bg-gray-100 transition-colors"
            >
                <Bell size={20} />
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full"></span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-100 rounded-lg shadow-xl z-40 overflow-hidden animate-fade-in-down">
                    <div className="px-4 py-3 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                        <h3 className="text-sm font-semibold text-gray-800">Notificaciones</h3>
                        <span className="text-xs text-primary-600 font-medium cursor-pointer hover:underline">
                            Marcar todas como leídas
                        </span>
                    </div>

                    <div className="max-h-96 overflow-y-auto">
                        {notifications.length > 0 ? (
                            notifications.map((notification) => (
                                <div
                                    key={notification.id}
                                    className={`px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer ${!notification.read ? 'bg-blue-50/30' : ''
                                        }`}
                                >
                                    <div className="flex justify-between items-start mb-1">
                                        <h4 className={`text-sm ${!notification.read ? 'font-semibold text-gray-900' : 'font-medium text-gray-700'}`}>
                                            {notification.title}
                                        </h4>
                                        <span className="text-xs text-gray-400 whitespace-nowrap ml-2">{notification.time}</span>
                                    </div>
                                    <p className="text-xs text-gray-500 line-clamp-2">{notification.message}</p>
                                </div>
                            ))
                        ) : (
                            <div className="px-4 py-8 text-center text-gray-500 text-sm">
                                No tienes notificaciones nuevas
                            </div>
                        )}
                    </div>

                    <div className="px-4 py-2 bg-gray-50 border-t border-gray-100 text-center">
                        <button className="text-xs font-medium text-gray-600 hover:text-primary-600">
                            Ver todas las notificaciones
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default NotificationsMenu
