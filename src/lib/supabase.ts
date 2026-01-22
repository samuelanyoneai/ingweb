import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Types para la base de datos
export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          username: string
          email: string
          password_hash: string
          is_active: boolean
          last_login: string | null
          two_factor_enabled: boolean
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['users']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['users']['Insert']>
      }
      employees: {
        Row: {
          id: string
          user_id: string | null
          employee_code: string
          first_name: string
          last_name: string
          gender: string | null
          email_personal: string
          phone: string | null
          department_id: string | null
          hire_date: string
          end_date: string | null
          job_title: string | null
          salary: number | null
          manager_id: string | null
          status: string
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['employees']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['employees']['Insert']>
      }
      attendances: {
        Row: {
          id: string
          employee_id: string
          type: string // 'check-in' | 'check-out'
          timestamp: string
          source: string | null // 'web' | 'mobile' | 'biometric'
          latitude: number | null
          longitude: number | null
          note: string | null
          created_by: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['attendances']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['attendances']['Insert']>
      }
      requests: {
        Row: {
          id: string
          employee_id: string
          request_type_id: string
          start_date: string
          end_date: string
          days: number | null
          reason: string | null
          status: string // 'pending' | 'approved' | 'rejected'
          submitted_at: string | null
          resolved_at: string | null
          resolved_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['requests']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['requests']['Insert']>
      }
      request_types: {
        Row: {
          id: string
          code: string
          name: string
          description: string | null
        }
        Insert: Omit<Database['public']['Tables']['request_types']['Row'], 'id'>
        Update: Partial<Database['public']['Tables']['request_types']['Insert']>
      }
      roles: {
        Row: {
          id: string
          name: string
          description: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['roles']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['roles']['Insert']>
      }
      user_roles: {
        Row: {
          user_id: string
          role_id: string
          assigned_at: string
        }
        Insert: Omit<Database['public']['Tables']['user_roles']['Row'], 'assigned_at'>
        Update: Partial<Database['public']['Tables']['user_roles']['Insert']>
      }
      shifts: {
        Row: {
          id: string
          name: string
          description: string | null
          start_time: string
          end_time: string
          break_duration: number | null
          color: string | null
          is_active: boolean
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['shifts']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['shifts']['Insert']>
      }
      employee_shifts: {
        Row: {
          id: string
          employee_id: string
          shift_id: string
          start_date: string
          end_date: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['employee_shifts']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['employee_shifts']['Insert']>
      }
    }
  }
}

