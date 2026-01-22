import React, { useState, useEffect } from 'react'
import FormInput from '../components/common/FormInput'
import { useAppStore } from '../store/appStore'

// --- 2. Sub-Componente: Sección de Tarjeta Reutilizable ---
type CardSectionProps = {
  title: string;
  description: string;
  children: React.ReactNode;
  onSubmit?: (e: React.FormEvent) => void;
  showButton?: boolean;
}

const CardSection = ({ title, description, children, onSubmit, showButton = true }: CardSectionProps) => {
  return (
    <form onSubmit={onSubmit} className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">

      {/* Cabecera de la tarjeta */}
      <div className="px-6 py-5">
        <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
        <p className="mt-1 text-sm text-gray-500">{description}</p>
      </div>

      {/* Cuerpo de la tarjeta (el formulario) */}
      <div className="bg-white px-6 py-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
        {children}
      </div>

      {/* Pie de la tarjeta (el botón) */}
      {showButton && (
        <div className="bg-gray-50 px-6 py-4 text-right">
          <button
            type="submit"
            className="bg-gray-800 text-white font-semibold py-2 px-5 rounded-lg hover:bg-gray-700 transition-colors text-sm"
          >
            Guardar Cambios
          </button>
        </div>
      )}
    </form>
  )
}


// --- 3. El Componente Principal de la Página ---
const SettingsPage = () => {
  const { user } = useAppStore()
  
  // Estados para la información del perfil
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('')
  
  // Estados para cambio de contraseña
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  // Cargar datos del usuario al montar el componente
  useEffect(() => {
    if (user) {
      setFullName(user.name || '')
      setEmail(user.email || '')
      setRole(user.role || '')
    }
  }, [user])

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Guardar perfil:', { fullName, email })
    // TODO: Implementar actualización de perfil
    alert('Funcionalidad de actualización de perfil en desarrollo')
  }

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (newPassword !== confirmPassword) {
      alert('Las contraseñas no coinciden')
      return
    }
    
    if (newPassword.length < 8) {
      alert('La contraseña debe tener al menos 8 caracteres')
      return
    }
    
    console.log('Cambiar contraseña')
    // TODO: Implementar cambio de contraseña
    alert('Funcionalidad de cambio de contraseña en desarrollo')
    
    // Limpiar campos
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
  }

  return (
    <div className="space-y-8">
      
      {/* === CABECERO === */}
      <div>
        <h1 className="text-3xl font-bold text-gray-800">
          Configuración
        </h1>
        <p className="mt-2 text-gray-600">
          Gestiona tu perfil, preferencias y seguridad de la cuenta.
        </p>
      </div>

      {/* === TARJETA 1: PERFIL === */}
      <CardSection
        title="Información del Perfil"
        description="Actualiza tu nombre y dirección de correo."
        onSubmit={handleProfileSubmit}
        showButton={false}
      >
        <FormInput 
          label="Nombre Completo" 
          id="fullName" 
          placeholder="Tu Nombre" 
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />
        <FormInput 
          label="Email" 
          id="email" 
          type="email" 
          placeholder="tu.email@empresa.com" 
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <FormInput 
          label="Rol" 
          id="role" 
          placeholder="Gerente de Proyecto" 
          value={role}
          disabled={true} // El rol no se puede cambiar
        />
      </CardSection>

      {/* === TARJETA 2: CONTRASEÑA === */}
      <CardSection
        title="Cambiar Contraseña"
        description="Se recomienda usar una contraseña segura que no uses en otros sitios."
        onSubmit={handlePasswordSubmit}
      >
        <FormInput 
          label="Contraseña Actual" 
          id="currentPassword" 
          type="password" 
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          required
        />
        <FormInput 
          label="Nueva Contraseña" 
          id="newPassword" 
          type="password" 
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          required
        />
        <FormInput 
          label="Confirmar Nueva Contraseña" 
          id="confirmPassword" 
          type="password" 
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />
      </CardSection>

    </div>
  )
}

export default SettingsPage