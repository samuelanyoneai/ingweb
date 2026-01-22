import { X, Palette, Sparkles } from 'lucide-react'
import { useCustomizationStore } from '../../store/customizationStore'
import { useAppStore } from '../../store/appStore'

type Props = {
  isOpen: boolean
  onClose: () => void
}

const WelcomeCustomizationModal = ({ isOpen, onClose }: Props) => {
  const { user } = useAppStore()
  const { markWelcomeModalSeen, openCustomizationPanel } = useCustomizationStore()

  if (!isOpen) return null

  const handleCustomize = async () => {
    // Validar que existe companyId antes de intentar guardar
    if (!user?.companyId || user.companyId.trim() === '') {
      console.warn('No companyId found, cannot save customization preference')
      onClose()
      return
    }
    
    try {
      await markWelcomeModalSeen(user.companyId)
    } catch (error) {
      console.error('Error marking welcome modal as seen:', error)
    }
    onClose()
    openCustomizationPanel()
  }

  const handleSkip = async () => {
    // Validar que existe companyId antes de intentar guardar
    if (!user?.companyId || user.companyId.trim() === '') {
      console.warn('No companyId found, cannot save skip preference')
      onClose()
      return
    }
    
    try {
      await markWelcomeModalSeen(user.companyId)
    } catch (error) {
      console.error('Error marking welcome modal as seen:', error)
    }
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto">
      {/* Overlay con efecto de blur */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={handleSkip}
      />
      
      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-scale-in">
          
          {/* Header con gradiente */}
          <div className="relative bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 px-8 py-10 text-white">
            <button
              onClick={handleSkip}
              className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors"
            >
              <X size={24} />
            </button>
            
            <div className="flex items-center justify-center mb-4">
              <div className="bg-white/20 rounded-full p-4">
                <Sparkles size={40} className="text-white" />
              </div>
            </div>
            
            <h2 className="text-2xl font-bold text-center">
              Bienvenido a tu espacio de trabajo
            </h2>
            <p className="text-white/90 text-center mt-2">
              Personaliza la experiencia para tu empresa
            </p>
          </div>
          
          {/* Contenido */}
          <div className="px-8 py-6">
            <p className="text-gray-600 text-center mb-6">
              Como administrador, puedes personalizar la apariencia del sistema para que refleje la identidad de <strong>{user?.companyName || 'tu empresa'}</strong>.
            </p>
            
            {/* Features */}
            <div className="space-y-4 mb-8">
              <div className="flex items-start gap-3">
                <div className="bg-indigo-100 rounded-lg p-2 mt-0.5">
                  <Palette size={20} className="text-indigo-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">Colores y Tema</h4>
                  <p className="text-sm text-gray-500">Elige los colores que representen tu marca</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="bg-purple-100 rounded-lg p-2 mt-0.5">
                  <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">Tipografia</h4>
                  <p className="text-sm text-gray-500">Selecciona entre 10 fuentes profesionales</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="bg-pink-100 rounded-lg p-2 mt-0.5">
                  <svg className="w-5 h-5 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">Logo Personalizado</h4>
                  <p className="text-sm text-gray-500">Sube el logo de tu empresa</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="bg-amber-100 rounded-lg p-2 mt-0.5">
                  <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">Widgets del Dashboard</h4>
                  <p className="text-sm text-gray-500">Decide que informacion ver y en que orden</p>
                </div>
              </div>
            </div>
            
            {/* Nota */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-800">
                <strong>Nota:</strong> Estos cambios solo afectaran a los usuarios de tu empresa. Podras modificarlos en cualquier momento desde Configuracion.
              </p>
            </div>
            
            {/* Botones */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleSkip}
                className="flex-1 px-6 py-3 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors font-medium"
              >
                Ahora no
              </button>
              <button
                onClick={handleCustomize}
                className="flex-1 px-6 py-3 text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all font-medium shadow-lg shadow-indigo-500/30"
              >
                Personalizar ahora
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <style>{`
        @keyframes scale-in {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-scale-in {
          animation: scale-in 0.2s ease-out;
        }
      `}</style>
    </div>
  )
}

export default WelcomeCustomizationModal
