import { create } from 'zustand'
import {
  getAllCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  deactivateCompany,
  activateCompany,
  deleteCompany,
  getCompanyStats,
  searchCompanies
} from '../api/companies'
import type {
  CompanyWithStats,
  Company,
  CreateCompanyData,
  UpdateCompanyData
} from '../api/companies'

interface CompaniesStore {
  // Estado
  companies: CompanyWithStats[]
  selectedCompany: Company | null
  companyStats: any | null
  loading: boolean
  error: string | null

  // Acciones
  loadCompanies: () => Promise<void>
  loadCompanyById: (companyId: string) => Promise<void>
  loadCompanyStats: (companyId: string) => Promise<void>
  createNewCompany: (companyData: CreateCompanyData, createdBy: string) => Promise<Company>
  updateExistingCompany: (companyId: string, updates: UpdateCompanyData) => Promise<void>
  deactivateCompanyById: (companyId: string) => Promise<void>
  activateCompanyById: (companyId: string) => Promise<void>
  deleteCompanyById: (companyId: string) => Promise<void>
  searchCompaniesByQuery: (query: string) => Promise<void>
  clearError: () => void
  clearSelectedCompany: () => void
}

export const useCompaniesStore = create<CompaniesStore>((set) => ({
  // Estado inicial
  companies: [],
  selectedCompany: null,
  companyStats: null,
  loading: false,
  error: null,

  // Cargar todas las empresas
  loadCompanies: async () => {
    try {
      set({ loading: true, error: null })
      const data = await getAllCompanies()
      set({ companies: data, loading: false })
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Error al cargar empresas',
        loading: false
      })
    }
  },

  // Cargar una empresa por ID
  loadCompanyById: async (companyId: string) => {
    try {
      set({ loading: true, error: null })
      const data = await getCompanyById(companyId)
      set({ selectedCompany: data, loading: false })
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Error al cargar empresa',
        loading: false
      })
    }
  },

  // Cargar estadísticas de una empresa
  loadCompanyStats: async (companyId: string) => {
    try {
      set({ loading: true, error: null })
      const data = await getCompanyStats(companyId)
      set({ companyStats: data, loading: false })
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Error al cargar estadísticas',
        loading: false
      })
    }
  },

  // Crear nueva empresa
  createNewCompany: async (companyData: CreateCompanyData, createdBy: string) => {
    try {
      set({ loading: true, error: null })
      const newCompany = await createCompany(companyData, createdBy)
      
      // Recargar lista de empresas
      const companies = await getAllCompanies()
      set({ companies, loading: false })
      
      return newCompany
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Error al crear empresa',
        loading: false
      })
      throw error
    }
  },

  // Actualizar empresa existente
  updateExistingCompany: async (companyId: string, updates: UpdateCompanyData) => {
    try {
      set({ loading: true, error: null })
      await updateCompany(companyId, updates)
      
      // Recargar lista de empresas
      const companies = await getAllCompanies()
      set({ companies, loading: false })
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Error al actualizar empresa',
        loading: false
      })
      throw error
    }
  },

  // Desactivar empresa
  deactivateCompanyById: async (companyId: string) => {
    try {
      set({ loading: true, error: null })
      await deactivateCompany(companyId)
      
      // Recargar lista
      const companies = await getAllCompanies()
      set({ companies, loading: false })
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Error al desactivar empresa',
        loading: false
      })
      throw error
    }
  },

  // Activar empresa
  activateCompanyById: async (companyId: string) => {
    try {
      set({ loading: true, error: null })
      await activateCompany(companyId)
      
      // Recargar lista
      const companies = await getAllCompanies()
      set({ companies, loading: false })
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Error al activar empresa',
        loading: false
      })
      throw error
    }
  },

  // Eliminar empresa permanentemente
  deleteCompanyById: async (companyId: string) => {
    try {
      set({ loading: true, error: null })
      await deleteCompany(companyId)
      
      // Recargar lista
      const companies = await getAllCompanies()
      set({ companies, loading: false })
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Error al eliminar empresa',
        loading: false
      })
      throw error
    }
  },

  // Buscar empresas
  searchCompaniesByQuery: async (query: string) => {
    try {
      set({ loading: true, error: null })
      const data = await searchCompanies(query)
      set({ companies: data, loading: false })
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Error al buscar empresas',
        loading: false
      })
    }
  },

  // Limpiar error
  clearError: () => set({ error: null }),

  // Limpiar empresa seleccionada
  clearSelectedCompany: () => set({ selectedCompany: null, companyStats: null })
}))

export default useCompaniesStore

