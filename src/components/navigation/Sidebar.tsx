import { 
  Home, 
  Users, 
  BarChart2, 
  Bell, 
  Settings, 
  Calendar, 
  List, 
  FileText, 
  Clock, 
  Building2, 
  Palette,
  FolderKanban,
  Package,
  FileStack,
  GraduationCap,
  ClipboardCheck
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAppStore } from '../../store/appStore'
import { useCustomizationStore } from '../../store/customizationStore'
import { DEFAULT_SIDEBAR } from '../../api/customization'

import logo from '../../assets/logo.png' 


type NavLinkItem = {
  to: string
  label: string
  icon: React.ComponentType<{ size?: number; className?: string }>
}

// Mapa de iconos para usar con la configuración del sidebar
const ICON_MAP: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  Home,
  List,
  Clock,
  FileText,
  Users,
  BarChart2,
  Calendar,
  Bell,
  Settings,
  Building2,
  FolderKanban,
  Package,
  FileStack,
  GraduationCap,
  ClipboardCheck,
}

const superAdminNavLinks: NavLinkItem[] = [
  { to: '/superadmin', label: 'Gestión de Empresas', icon: Building2 },
  { to: '/configuracion', label: 'Configuración', icon: Settings },
]

export const Sidebar = () => {
  const { user } = useAppStore()
  const { getEffectiveCustomization, openCustomizationPanel } = useCustomizationStore()
  
  // Obtener configuración de personalización
  const customization = getEffectiveCustomization()
  const customLogo = customization.logo_url
  const colorTheme = customization.color_theme
  
  // Determinar qué enlaces mostrar según el rol
  const isSuperAdmin = user?.role === 'SuperAdmin'
  const isAdmin = ['SuperAdmin', 'AdminRRHH', 'Manager'].includes(user?.role || '')
  const hasValidCompany = !!user?.companyId && user.companyId.trim() !== ''
  
  // Para SuperAdmin usar enlaces fijos, para otros usuarios usar configuración personalizada
  const sidebarConfig = customization.sidebar_config || DEFAULT_SIDEBAR
  
  // Convertir la configuración del sidebar a NavLinkItems ordenados y filtrados
  const navLinks: NavLinkItem[] = isSuperAdmin 
    ? superAdminNavLinks 
    : [...sidebarConfig]
        .filter(item => {
          // Filtrar por visibilidad
          if (!item.visible) return false
          
          // Filtrar módulo "Personal" - solo para administradores
          if (item.id === 'personal' && !isAdmin) return false
          
          return true
        })
        .sort((a, b) => a.order - b.order)
        .map(item => ({
          to: item.to,
          label: item.label,
          icon: ICON_MAP[item.icon] || Home,
        }))
  
  return (
    <aside 
      className="w-64 min-h-full p-4 flex flex-col border-r transition-colors duration-300"
      style={{ 
        backgroundColor: colorTheme.sidebar,
        borderColor: `${colorTheme.sidebar}50`
      }}
    >
      
      {/* --- LOGO SECTION --- */}
      <div className="mb-8 flex justify-center items-center h-16">
        {customLogo ? (
          <img 
            src={customLogo} 
            alt="Company Logo" 
            className="h-full w-auto object-contain"
          />
        ) : (
          <img 
            src={logo} 
            alt="PUNTO Pymes Logo" 
            className="h-full w-auto"
          />
        )}
      </div>

      <nav className="flex-1">
        <ul>
          {navLinks.map((link) => (
            <li key={link.label} className="mb-2">
              <NavLink
                to={link.to}
                className="flex items-center p-3 rounded-lg transition-colors"
                style={({ isActive }) => ({
                  backgroundColor: isActive ? colorTheme.primary : 'transparent',
                  color: isActive ? '#FFFFFF' : colorTheme.sidebarText,
                })}
              >
                <link.icon size={20} className="mr-3" />
                <span className="font-medium">{link.label}</span>
              </NavLink>
            </li>
          ))}
          
          {/* Boton de Personalizar solo para admins con empresa válida */}
          {isAdmin && !isSuperAdmin && hasValidCompany && (
            <li className="mb-2">
              <button
                onClick={openCustomizationPanel}
                className="w-full flex items-center p-3 rounded-lg transition-colors hover:opacity-80"
                style={{ 
                  color: colorTheme.sidebarText,
                  backgroundColor: `${colorTheme.primary}20`
                }}
              >
                <Palette size={20} className="mr-3" />
                <span className="font-medium">Personalizar</span>
              </button>
            </li>
          )}
        </ul>
      </nav>

      {!isSuperAdmin && (
      <div 
        className="text-white p-4 rounded-lg text-center"
        style={{ backgroundColor: colorTheme.primary }}
      >
        <h3 className="font-bold text-lg mb-2">Upgrade Insights</h3>
        <p className="text-sm opacity-90">
          Sincroniza con tu ERP para obtener datos automaticos.
        </p>
        <button 
          className="font-bold py-2 px-4 rounded-lg mt-4 w-full transition-colors"
          style={{ 
            backgroundColor: colorTheme.sidebar,
            color: colorTheme.sidebarText
          }}
        >
          Actualizar
        </button>
      </div>
      )}
    </aside>
  )
}

export default Sidebar