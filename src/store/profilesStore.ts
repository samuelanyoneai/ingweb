import { create } from 'zustand'
import type { Profile } from '../types/profile.types'
import { getAllEmployees, transformEmployeesForTable } from '../api/employees'

// Estado global de perfiles de empleados
type ProfilesState = {
  profiles: Profile[]
  isLoading: boolean
  addProfile: (profile: Profile) => void
  updateProfile: (id: number, profile: Partial<Profile>) => void
  deleteProfile: (id: number) => void
  loadSample: () => void
  loadEmployees: (companyId: string) => Promise<void>
}

const STORAGE_KEY = 'punto-profiles'

// Lee perfiles desde localStorage
const readStored = (): Profile[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return JSON.parse(raw)
  } catch (e) {
    return []
  }
}

// Persiste cambios en localStorage
const persist = (profiles: Profile[]) => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles)) } catch (e) {}
}

export const useProfilesStore = create<ProfilesState>((set, get) => ({
  profiles: readStored(),
  isLoading: false,
  
  // Agrega un nuevo perfil
  // TODO: Reemplazar con POST /api/profiles
  addProfile: (profile) => {
    const next = [...get().profiles, profile]
    persist(next)
    set({ profiles: next })
  },

  // Actualiza un perfil existente
  // TODO: Reemplazar con PUT /api/profiles/:id
  updateProfile: (id, updated) => {
    const next = get().profiles.map((p) => p.id === id ? { ...p, ...updated } : p)
    persist(next)
    set({ profiles: next })
  },

  // Elimina un perfil (soft delete o hard delete)
  // TODO: Reemplazar con DELETE /api/profiles/:id
  deleteProfile: (id) => {
    const next = get().profiles.filter((p) => p.id !== id)
    persist(next)
    set({ profiles: next })
  },

  // Carga datos de muestra para desarrollo
  loadSample: () => {
    const samples: Profile[] = [
      { id: 1, name: 'Juan Pablo Salinas', role: 'Desarrollador Front-end', email: 'juan@punto.com', status: 'Activo', avatarUrl: '' },
      { id: 2, name: 'Samuel Reyes', role: 'Diseñador UX/UI', email: 'samuel@punto.com', status: 'Activo', avatarUrl: '' },
      { id: 3, name: 'Camilo Velepucha', role: 'Gerente de Proyecto', email: 'camilo@punto.com', status: 'Activo', avatarUrl: '' },
      { id: 4, name: 'Ana Lucía Mora', role: 'Especialista QA', email: 'ana.mora@empresa.com', status: 'Inactivo', avatarUrl: '' },
      { id: 5, name: 'Carlos Perez', role: 'Backend Developer', email: 'carlos@punto.com', status: 'En Pausa', avatarUrl: '' },
    ]
    persist(samples)
    set({ profiles: samples })
  },

  // Carga empleados reales desde la base de datos filtrados por empresa
  loadEmployees: async (companyId: string) => {
    try {
      set({ isLoading: true })
      const employees = await getAllEmployees(companyId)
      const tableData = transformEmployeesForTable(employees)
      
      // Convertir al formato Profile
      // Nota: Usamos el UUID como string en el id para mantener la referencia correcta
      const profiles: Profile[] = tableData.map(emp => ({
        id: emp.id, // Mantener el UUID como string
        name: emp.name,
        role: emp.role,
        email: emp.email,
        status: emp.status,
        avatarUrl: ''
      }))
      
      persist(profiles)
      set({ profiles, isLoading: false })
    } catch (error) {
      console.error('Error al cargar empleados:', error)
      set({ isLoading: false })
    }
  }
}))

export default useProfilesStore
