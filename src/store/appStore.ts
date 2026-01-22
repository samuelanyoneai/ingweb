
import { create } from 'zustand'

// Definición de usuario y roles disponibles en el sistema
type User = {
  id: string;
  email: string;
  name: string;
  role: 'SuperAdmin' | 'AdminRRHH' | 'Manager' | 'Empleado' | 'Auditor';
  employeeId?: string;
  avatarUrl?: string;
  companyId?: string; // ID de la empresa a la que pertenece el usuario
  companyName?: string; // Nombre de la empresa
}

type StoredAuth = {
  token: string | null
  user: User | null
}

// Estado global de autenticación
// TODO: Integrar con JWT y validación de sesión en backend
type AppState = {
  token: string | null
  user: User | null
  isAuthenticated: boolean
  login: (token: string, user: User) => void
  logout: () => void
  updateUser: (updates: Partial<User>) => void
}

const STORAGE_KEY = 'punto-auth'

// Recupera sesión persistida
const readStored = (): StoredAuth => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { token: null, user: null }
    return JSON.parse(raw)
  } catch (e) {
    return { token: null, user: null }
  }
}

export const useAppStore = create<AppState>((set) => {
  const stored = (typeof window !== 'undefined') ? readStored() : { token: null, user: null }

  // Guarda o elimina sesión en localStorage
  const persist = (token: string | null, user: User | null) => {
    try {
      if (token && user) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user }))
      } else {
        localStorage.removeItem(STORAGE_KEY)
      }
    } catch (e) {
      // ignore
    }
  }

  return {
    token: stored.token,
    user: stored.user,
    isAuthenticated: !!stored.token,

    // Inicia sesión y guarda token
    // TODO: Validar token con backend antes de persistir
    login: (token: string, user: User) => {
      persist(token, user)
      set({ token, user, isAuthenticated: true })
    },

    // Cierra sesión y limpia almacenamiento
    logout: () => {
      persist(null, null)
      set({ token: null, user: null, isAuthenticated: false })
    },

    // Actualiza información del usuario
    updateUser: (updates: Partial<User>) => {
      set((state) => {
        if (!state.user || !state.token) return state
        const updatedUser = { ...state.user, ...updates }
        persist(state.token, updatedUser)
        return { user: updatedUser }
      })
    },
  }
})

export default useAppStore
