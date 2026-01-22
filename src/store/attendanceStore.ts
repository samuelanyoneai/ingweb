import { create } from 'zustand'
import {
  checkIn,
  checkOut,
  getEmployeeAttendances,
  getAllAttendances,
  getTodayAttendance,
  getAttendanceStats,
  type AttendancePair,
} from '../api/attendances'

type AttendanceState = {
  attendances: AttendancePair[]
  todayAttendance: AttendancePair | null
  stats: {
    total: number
    present: number
    absent: number
    late: number
    remote: number
    halfDay: number
  } | null
  loading: boolean
  error: string | null

  // Actions
  checkIn: (employeeId: string, userId: string, companyId: string, note?: string) => Promise<void>
  checkOut: (employeeId: string, userId: string, companyId: string) => Promise<void>
  loadEmployeeAttendances: (employeeId: string, companyId: string, startDate?: string, endDate?: string) => Promise<void>
  loadAllAttendances: (companyId: string, startDate?: string, endDate?: string) => Promise<void>
  loadTodayAttendance: (employeeId: string, companyId: string) => Promise<void>
  loadStats: (companyId: string, employeeId?: string) => Promise<void>
  clearError: () => void
  reset: () => void
}

const initialState = {
  attendances: [],
  todayAttendance: null,
  stats: null,
  loading: false,
  error: null,
}

export const useAttendanceStore = create<AttendanceState>((set) => ({
  ...initialState,

  checkIn: async (employeeId: string, userId: string, companyId: string, note?: string) => {
    set({ loading: true, error: null })
    try {
      await checkIn(employeeId, userId, companyId, note)
      // Recargar asistencia de hoy
      const todayData = await getTodayAttendance(employeeId, companyId)
      set({ todayAttendance: todayData, loading: false })
    } catch (error: any) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  checkOut: async (employeeId: string, userId: string, companyId: string) => {
    set({ loading: true, error: null })
    try {
      await checkOut(employeeId, userId, companyId)
      // Recargar asistencia de hoy
      const todayData = await getTodayAttendance(employeeId, companyId)
      set({ todayAttendance: todayData, loading: false })
    } catch (error: any) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  loadEmployeeAttendances: async (employeeId: string, companyId: string, startDate?: string, endDate?: string) => {
    set({ loading: true, error: null })
    try {
      const attendances = await getEmployeeAttendances(employeeId, companyId, startDate, endDate)
      set({ attendances, loading: false })
    } catch (error: any) {
      set({ error: error.message, loading: false })
    }
  },

  loadAllAttendances: async (companyId: string, startDate?: string, endDate?: string) => {
    set({ loading: true, error: null })
    try {
      const attendances = await getAllAttendances(companyId, startDate, endDate)
      set({ attendances, loading: false })
    } catch (error: any) {
      set({ error: error.message, loading: false })
    }
  },

  loadTodayAttendance: async (employeeId: string, companyId: string) => {
    set({ loading: true, error: null })
    try {
      const attendance = await getTodayAttendance(employeeId, companyId)
      set({ todayAttendance: attendance, loading: false })
    } catch (error: any) {
      set({ error: error.message, loading: false })
    }
  },

  loadStats: async (companyId: string, employeeId?: string) => {
    set({ loading: true, error: null })
    try {
      const stats = await getAttendanceStats(companyId, employeeId)
      set({ stats, loading: false })
    } catch (error: any) {
      set({ error: error.message, loading: false })
    }
  },

  clearError: () => set({ error: null }),

  reset: () => set(initialState),
}))

export default useAttendanceStore

