import { useState, useEffect, useRef } from 'react'
import Sidebar from '../components/navigation/Sidebar'
import TopBar from '../components/navigation/TopBar'
import { Outlet } from 'react-router-dom'
import { useAppStore } from '../store/appStore'
import { useCustomizationStore } from '../store/customizationStore'
import WelcomeCustomizationModal from '../components/customization/WelcomeCustomizationModal'
import CustomizationPanel from '../components/customization/CustomizationPanel'

// Layout principal de la aplicación
// Estructura: Sidebar (izq) + TopBar (arriba) + Contenido (centro)
const AppLayout = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { user } = useAppStore()
  const { 
    loadCustomization, 
    showWelcomeModal, 
    setShowWelcomeModal,
    resetCustomization
  } = useCustomizationStore()
  
  // Referencia para detectar cambios de usuario
  const previousUserIdRef = useRef<string | null>(null)
  
  // Cargar configuración de personalización cuando cambia el usuario
  useEffect(() => {
    const currentUserId = user?.id || null
    const previousUserId = previousUserIdRef.current
    
    // Si el usuario cambió (diferente ID), reiniciar personalización
    if (previousUserId !== null && previousUserId !== currentUserId) {
      console.log('User changed, resetting customization')
      resetCustomization()
    }
    
    // Actualizar referencia
    previousUserIdRef.current = currentUserId
    
    // Cargar personalización si hay companyId
    if (user?.companyId && user.companyId.trim() !== '') {
      loadCustomization(user.companyId)
    }
  }, [user?.id, user?.companyId, loadCustomization, resetCustomization])
  
  // Determinar si mostrar modal de bienvenida (solo para admins CON companyId)
  const isAdmin = ['AdminRRHH', 'Manager'].includes(user?.role || '')
  const hasValidCompany = !!user?.companyId && user.companyId.trim() !== ''
  const shouldShowWelcomeModal = showWelcomeModal && isAdmin && hasValidCompany

  return (
    <div className="flex bg-gray-100 min-h-screen">
      
      {/* --- SIDEBAR DE ESCRITORIO --- */}
      <div className="hidden md:flex">
        <Sidebar />
      </div>

      {/* --- CONTENEDOR PRINCIPAL (TopBar + Contenido) --- */}
      <div className="flex-1 flex flex-col">
        
        <TopBar onMenuClick={() => setIsMobileMenuOpen(true)} />

        {/* El <main> ahora solo se encarga del scroll */}
        <main className="flex-1 h-screen overflow-y-auto">
          
          {/* Contenedor con max-width */}
          <div className="max-w-7xl mx-auto p-4 md:p-8">
            <Outlet />
          </div>

        </main>
      </div>

      {/* --- SIDEBAR MOVIL (Menu Flotante) --- */}
      {isMobileMenuOpen && (
        <>
          {/* Fondo oscuro (Scrim) */}
          <div 
            className="fixed inset-0 bg-black/50 z-10 md:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-hidden="true"
          ></div>
          
          {/* Contenedor del Sidebar con scroll */}
          <div className="fixed top-0 left-0 z-20 md:hidden h-full overflow-y-auto">
            <Sidebar />
          </div>
        </>
      )}
      
      {/* --- MODAL DE BIENVENIDA PARA PERSONALIZACION --- */}
      <WelcomeCustomizationModal 
        isOpen={shouldShowWelcomeModal}
        onClose={() => setShowWelcomeModal(false)}
      />
      
      {/* --- PANEL DE PERSONALIZACION --- */}
      <CustomizationPanel />
    </div>
  )
}

export default AppLayout