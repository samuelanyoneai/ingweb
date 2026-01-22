import { Moon, X, Mail, CheckCircle, AlertCircle } from 'lucide-react'
import FormInput from '../components/common/FormInput'
import logo from '../assets/logo.png' // Importa el logo que ya subiste
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../store/appStore'
import { loginApi, resetPasswordApi } from '../api/auth'
import { useState } from 'react'

const LoginPage = () => {
  const navigate = useNavigate()
  const login = useAppStore((s) => s.login)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // Estados para el modal de recuperación de contraseña
  const [showResetModal, setShowResetModal] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [resetLoading, setResetLoading] = useState(false)
  const [resetError, setResetError] = useState<string | null>(null)
  const [resetSuccess, setResetSuccess] = useState<string | null>(null)

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setResetError(null)
    setResetSuccess(null)

    if (!resetEmail.trim()) {
      setResetError('Por favor ingresa tu correo electrónico')
      return
    }

    setResetLoading(true)
    try {
      const result = await resetPasswordApi(resetEmail.trim())
      setResetSuccess(result.message)
      // Cerrar modal después de 5 segundos
      setTimeout(() => {
        setShowResetModal(false)
        setResetEmail('')
        setResetSuccess(null)
      }, 5000)
    } catch (err: any) {
      setResetError(err?.message || 'Error al restablecer la contraseña')
    } finally {
      setResetLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    const form = new FormData(e.currentTarget)
    const email = (form.get('email') as string) || ''
    const password = (form.get('password') as string) || ''

    setLoading(true)
    try {
      const resp = await loginApi(email, password)
      // Si la API simulada devuelve role/user, preferimos esa información.
      // Si no, determinamos role a partir del correo (admin@punto.com => SuperAdmin, resto => Empleado)
      const user = resp.user || {
        email,
        name: email,
        role: email === 'admin@punto.com' ? 'SuperAdmin' : 'Empleado',
      }
      // Guardamos token y user en el store (persistente)
      login(resp.token, user as any)
      
      // Determinar la ruta de destino según el rol
      // SuperAdmin va a /superadmin, otros usuarios van a /
      const destination = user.role === 'SuperAdmin' ? '/superadmin' : '/'
      
      // Forzar navegación y recarga de componentes
      navigate(destination, { replace: true })
    } catch (err: any) {
      setError(err?.message || 'Error al iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  return (
    // Fondo gris claro que ocupa toda la pantalla
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      
      {/* Tarjeta principal del Login */}
      <div className="relative bg-white p-8 sm:p-12 rounded-2xl shadow-xl w-full max-w-md">
        
        {/* Botón de Modo Oscuro (como en tu mockup) */}
        <button className="absolute top-6 right-6 text-gray-500 hover:text-gray-900">
          <Moon size={24} />
        </button>

        {/* Logo y Título */}
        <div className="flex flex-col items-center mb-8">
          <img 
            src={logo} 
            alt="Punto Pymes Logo" 
            className="h-20 w-auto mb-4" // Un logo más grande para el login
          />
          <h1 className="text-3xl font-bold text-gray-800">Punto Pymes</h1>
          <p className="text-gray-500 mt-2">
            Ingrese sus credenciales para acceder
          </p>
        </div>

        {/* Formulario */}
  <form className="space-y-6" onSubmit={handleSubmit}>
          {/* Usamos el componente FormInput que refactorizamos */}
          <FormInput
            label="Correo electrónico"
            id="email"
            type="email"
            placeholder="su.email@empresa.com"
          />
          <FormInput
            label="Contraseña"
            id="password"
            type="password"
            placeholder="••••••••"
          />

          {/* Links (Recordarme / Olvidó contraseña) */}
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center">
              <input
                id="rememberMe"
                name="rememberMe"
                type="checkbox"
                className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <label htmlFor="rememberMe" className="ml-2 block text-gray-700">
                Recordarme
              </label>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowResetModal(true)
                setResetError(null)
                setResetSuccess(null)
              }}
              className="font-medium text-primary-600 hover:text-primary-500"
            >
              ¿Olvidó su contraseña?
            </button>
          </div>

          {/* (Se eliminó selección de rol; rol se determina por el correo o por la API) */}

          {/* Mensaje de error */}
          {error && (
            <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
              {error}
            </div>
          )}

          {/* Botón de Iniciar Sesión */}
          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center bg-gray-800 text-white font-semibold py-3 px-4 rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-60"
            >
              {loading ? 'Cargando...' : 'INICIAR SESIÓN'}
            </button>
          </div>
        </form>
      </div>

      {/* Modal de Recuperación de Contraseña */}
      <PasswordResetModal
        isOpen={showResetModal}
        onClose={() => setShowResetModal(false)}
        email={resetEmail}
        setEmail={setResetEmail}
        onSubmit={handlePasswordReset}
        loading={resetLoading}
        error={resetError}
        success={resetSuccess}
      />
    </div>
  )
}

// Modal de recuperación de contraseña
const PasswordResetModal = ({
  isOpen,
  onClose,
  email,
  setEmail,
  onSubmit,
  loading,
  error,
  success
}: {
  isOpen: boolean
  onClose: () => void
  email: string
  setEmail: (email: string) => void
  onSubmit: (e: React.FormEvent) => void
  loading: boolean
  error: string | null
  success: string | null
}) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-xl shadow-xl w-full max-w-md p-6">
          
          {/* Header */}
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-800">
                Recuperar Contraseña
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Ingresa tu correo electrónico corporativo
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          {/* Success Message */}
          {success && (
            <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-start">
              <CheckCircle className="text-green-600 mt-0.5 mr-3 flex-shrink-0" size={20} />
              <div className="flex-1">
                <p className="text-sm text-green-800 font-medium">¡Contraseña restablecida!</p>
                <p className="text-sm text-green-700 mt-1">{success}</p>
                <p className="text-xs text-green-600 mt-2">Este modal se cerrará automáticamente...</p>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start">
              <AlertCircle className="text-red-600 mt-0.5 mr-3 flex-shrink-0" size={20} />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {/* Form */}
          {!success && (
            <form onSubmit={onSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Correo Electrónico
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu.correo@punto.com"
                    required
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-gray-900 placeholder:text-gray-400"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Se enviará una nueva contraseña a tu correo personal registrado.
                </p>
              </div>

              {/* Buttons */}
              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={loading}
                  className="px-6 py-2.5 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 text-white bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Enviando...' : 'Enviar Nueva Contraseña'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export default LoginPage