import { create } from 'zustand'
import {
  createRequest,
  getEmployeeRequests,
  getAllRequests,
  approveRequest,
  rejectRequest,
  getRequestTypes,
  type Request,
  type RequestType,
  type RequestStatus,
  type RequestInput,
} from '../api/requests'

type PermissionsState = {
  requests: Request[]
  requestTypes: RequestType[]
  loading: boolean
  error: string | null

  // Actions
  loadRequestTypes: (companyId: string) => Promise<void>
  loadEmployeeRequests: (employeeId: string, companyId: string) => Promise<void>
  loadAllRequests: (companyId: string, status?: RequestStatus) => Promise<void>
  createRequest: (input: RequestInput, companyId: string) => Promise<void>
  approveRequest: (requestId: string, approverId: string, companyId: string) => Promise<void>
  rejectRequest: (requestId: string, approverId: string, companyId: string, reason?: string) => Promise<void>
  clearError: () => void
  reset: () => void
}

const initialState = {
  requests: [],
  requestTypes: [],
  loading: false,
  error: null,
}

export const usePermissionsStore = create<PermissionsState>((set) => ({
  ...initialState,

  loadRequestTypes: async (companyId: string) => {
    set({ loading: true, error: null })
    try {
      const types = await getRequestTypes(companyId)
      set({ requestTypes: types, loading: false })
    } catch (error: any) {
      set({ error: error.message, loading: false })
    }
  },

  loadEmployeeRequests: async (employeeId: string, companyId: string) => {
    set({ loading: true, error: null })
    try {
      const requests = await getEmployeeRequests(employeeId, companyId)
      set({ requests, loading: false })
    } catch (error: any) {
      set({ error: error.message, loading: false })
    }
  },

  loadAllRequests: async (companyId: string, status?: RequestStatus) => {
    set({ loading: true, error: null })
    try {
      const requests = await getAllRequests(companyId, status)
      set({ requests, loading: false })
    } catch (error: any) {
      set({ error: error.message, loading: false })
    }
  },

  createRequest: async (input: RequestInput, companyId: string) => {
    set({ loading: true, error: null })
    try {
      const request = await createRequest(input, companyId)
      set((state) => ({
        requests: [request, ...state.requests],
        loading: false,
      }))
    } catch (error: any) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  approveRequest: async (requestId: string, approverId: string, companyId: string) => {
    set({ loading: true, error: null })
    try {
      const updated = await approveRequest(requestId, approverId, companyId)
      set((state) => ({
        requests: state.requests.map((r) => (r.id === requestId ? updated : r)),
        loading: false,
      }))
    } catch (error: any) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  rejectRequest: async (requestId: string, approverId: string, companyId: string, reason?: string) => {
    set({ loading: true, error: null })
    try {
      const updated = await rejectRequest(requestId, approverId, companyId, reason)
      set((state) => ({
        requests: state.requests.map((r) => (r.id === requestId ? updated : r)),
        loading: false,
      }))
    } catch (error: any) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  clearError: () => set({ error: null }),

  reset: () => set(initialState),
}))

export default usePermissionsStore
