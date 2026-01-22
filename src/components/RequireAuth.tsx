import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAppStore } from '../store/appStore'

const RequireAuth: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated)
  const location = useLocation()

  if (!isAuthenticated) {
    // Guard: si no está autenticado, redirige a /login y guarda la ruta origen
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}

export default RequireAuth
