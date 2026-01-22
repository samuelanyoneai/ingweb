import { Search, Menu, LogOut, Globe } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../../store/appStore'
import { useState, useRef, useEffect } from 'react'
import NotificationsMenu from './NotificationsMenu'

type TopBarProps = {
  onMenuClick: () => void;
}

const TopBar = ({ onMenuClick }: TopBarProps) => {
  const logout = useAppStore((s) => s.logout)
  const user = useAppStore((s) => s.user)
  const navigate = useNavigate()

  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement | null>(null)

  const handleLogout = () => {
    setMenuOpen(false)
    logout()
    navigate('/login')
  }

  // Cerrar el menú cuando se hace click fuera
  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!menuRef.current) return
      if (!menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('click', onDocClick)
    return () => document.removeEventListener('click', onDocClick)
  }, [])

  return (
    <header className="bg-white h-16 border-b border-gray-200">
      <div className="flex items-center justify-between h-full max-w-7xl mx-auto px-4 md:px-8">

        {/* --- LADO IZQUIERDO --- */}
        <div className="flex items-center">
          {/* Botón de Menú (Solo móvil) */}
          <button
            onClick={onMenuClick}
            className="text-gray-600 mr-3 md:hidden"
            aria-label="Abrir menú"
          >
            <Menu size={24} />
          </button>

          {/* Barra de Búsqueda (Solo escritorio) */}
          <div className="hidden md:flex items-center bg-gray-100 rounded-lg px-3">
            <Search size={20} className="text-gray-500" />
            <input
              type="text"
              placeholder="Buscar proyectos, personas, métricas..."
              className="bg-transparent h-10 pl-2 outline-none w-96"
            />
          </div>
        </div>

        {/* --- LADO DERECHO --- */}
        <div className="flex items-center space-x-3 md:space-x-6">

          {/* Ocultamos el icono de Globo en móvil */}
          <button className="hidden md:flex text-gray-600 hover:text-gray-900">
            <Globe size={20} />
          </button>

          {/* Menú de Notificaciones */}
          <NotificationsMenu />

          {/* Avatar, Nombre y Menú de Usuario */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen((s) => !s)}
              aria-haspopup="true"
              aria-expanded={menuOpen}
              className="flex items-center focus:outline-none"
              title="Abrir menú de usuario"
            >
              <div className="w-8 h-8 bg-gray-300 rounded-full md:mr-2 flex items-center justify-center text-sm text-white overflow-hidden">
                {user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  (user?.name || 'T').charAt(0)
                )}
              </div>
              <span className="hidden md:inline text-sm font-medium text-gray-700">{user?.name || 'Tu Nombre'}</span>
            </button>

            {/* Dropdown */}
            {menuOpen && (
              <div
                role="menu"
                aria-label="Menú de usuario"
                className="absolute right-0 mt-2 w-48 bg-white border border-gray-100 rounded-md shadow-lg z-30"
              >
                <button
                  role="menuitem"
                  onClick={() => { setMenuOpen(false); navigate('/personal') }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  Perfil
                </button>
                <button
                  role="menuitem"
                  onClick={() => { setMenuOpen(false); navigate('/configuracion') }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  Configuración
                </button>
                <div className="border-t border-gray-100" />
                <button
                  role="menuitem"
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center"
                >
                  <LogOut size={16} className="mr-2" /> Salir
                </button>
              </div>
            )}
          </div>
        </div>

      </div>
    </header>
  )
}

export default TopBar