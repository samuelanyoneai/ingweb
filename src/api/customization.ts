import { supabase } from '../lib/supabase'

// Tipos para la personalización
export type FontFamily = 
  | 'Inter'
  | 'Poppins'
  | 'Roboto'
  | 'Open Sans'
  | 'Montserrat'
  | 'Lato'
  | 'Nunito'
  | 'Raleway'
  | 'Source Sans Pro'
  | 'Ubuntu'

export type ColorTheme = {
  primary: string      // Color principal (botones, enlaces)
  secondary: string    // Color secundario
  accent: string       // Color de acento
  sidebar: string      // Color del sidebar
  sidebarText: string  // Color del texto del sidebar
}

export type WidgetConfig = {
  id: string
  name: string
  visible: boolean
  order: number
}

export type SidebarItemConfig = {
  id: string
  label: string
  to: string
  icon: string
  visible: boolean
  order: number
}

export type CompanyCustomization = {
  id?: string
  company_id: string
  logo_url: string | null
  font_family: FontFamily
  color_theme: ColorTheme
  widgets_config: WidgetConfig[]
  sidebar_config: SidebarItemConfig[]
  show_welcome_modal: boolean
  created_at?: string
  updated_at?: string
}

// Configuración por defecto
export const DEFAULT_COLOR_THEME: ColorTheme = {
  primary: '#3B82F6',      // Azul
  secondary: '#6366F1',    // Indigo
  accent: '#8B5CF6',       // Violeta
  sidebar: '#1F2937',      // Gris oscuro
  sidebarText: '#F9FAFB',  // Blanco
}

export const DEFAULT_WIDGETS: WidgetConfig[] = [
  { id: 'live-status', name: 'Estado del Sistema', visible: true, order: 1 },
  { id: 'stat-cards', name: 'Tarjetas de Estadísticas', visible: true, order: 2 },
  { id: 'activity-chart', name: 'Gráfico de Actividad', visible: true, order: 3 },
  { id: 'widgets-personalizables', name: 'Widgets Personalizables', visible: true, order: 4 },
  { id: 'detalle-dia', name: 'Detalle del Día', visible: true, order: 5 },
]

export const DEFAULT_SIDEBAR: SidebarItemConfig[] = [
  { id: 'inicio', label: 'Inicio', to: '/', icon: 'Home', visible: true, order: 1 },
  { id: 'tareas', label: 'Gestión de Tareas', to: '/tareas', icon: 'List', visible: true, order: 2 },
  { id: 'asistencia', label: 'Asistencia', to: '/asistencia', icon: 'Clock', visible: true, order: 3 },
  { id: 'permisos', label: 'Permisos', to: '/permisos', icon: 'FileText', visible: true, order: 4 },
  { id: 'personal', label: 'Personal', to: '/personal', icon: 'Users', visible: true, order: 5 },
  { id: 'reportes', label: 'Reportes', to: '/reportes', icon: 'BarChart2', visible: true, order: 6 },
  { id: 'calendario', label: 'Calendario', to: '/calendario', icon: 'Calendar', visible: true, order: 7 },
  { id: 'notificaciones', label: 'Notificaciones', to: '/notificaciones', icon: 'Bell', visible: true, order: 8 },
  { id: 'configuracion', label: 'Configuración', to: '/configuracion', icon: 'Settings', visible: true, order: 9 },
]

export const AVAILABLE_FONTS: { value: FontFamily; label: string; preview: string }[] = [
  { value: 'Inter', label: 'Inter', preview: 'Moderno y limpio' },
  { value: 'Poppins', label: 'Poppins', preview: 'Geométrico y amigable' },
  { value: 'Roboto', label: 'Roboto', preview: 'Material Design' },
  { value: 'Open Sans', label: 'Open Sans', preview: 'Neutral y legible' },
  { value: 'Montserrat', label: 'Montserrat', preview: 'Elegante y moderno' },
  { value: 'Lato', label: 'Lato', preview: 'Cálido y estable' },
  { value: 'Nunito', label: 'Nunito', preview: 'Redondeado y suave' },
  { value: 'Raleway', label: 'Raleway', preview: 'Elegante y delgado' },
  { value: 'Source Sans Pro', label: 'Source Sans Pro', preview: 'Adobe, profesional' },
  { value: 'Ubuntu', label: 'Ubuntu', preview: 'Moderno y distintivo' },
]

export const PRESET_COLOR_THEMES: { name: string; theme: ColorTheme }[] = [
  {
    name: 'Azul Corporativo',
    theme: {
      primary: '#3B82F6',
      secondary: '#6366F1',
      accent: '#8B5CF6',
      sidebar: '#1F2937',
      sidebarText: '#F9FAFB',
    }
  },
  {
    name: 'Verde Naturaleza',
    theme: {
      primary: '#10B981',
      secondary: '#059669',
      accent: '#34D399',
      sidebar: '#064E3B',
      sidebarText: '#ECFDF5',
    }
  },
  {
    name: 'Rojo Energético',
    theme: {
      primary: '#EF4444',
      secondary: '#DC2626',
      accent: '#F87171',
      sidebar: '#7F1D1D',
      sidebarText: '#FEF2F2',
    }
  },
  {
    name: 'Naranja Cálido',
    theme: {
      primary: '#F59E0B',
      secondary: '#D97706',
      accent: '#FBBF24',
      sidebar: '#78350F',
      sidebarText: '#FFFBEB',
    }
  },
  {
    name: 'Púrpura Premium',
    theme: {
      primary: '#8B5CF6',
      secondary: '#7C3AED',
      accent: '#A78BFA',
      sidebar: '#4C1D95',
      sidebarText: '#F5F3FF',
    }
  },
  {
    name: 'Rosa Moderno',
    theme: {
      primary: '#EC4899',
      secondary: '#DB2777',
      accent: '#F472B6',
      sidebar: '#831843',
      sidebarText: '#FDF2F8',
    }
  },
  {
    name: 'Cian Tecnológico',
    theme: {
      primary: '#06B6D4',
      secondary: '#0891B2',
      accent: '#22D3EE',
      sidebar: '#164E63',
      sidebarText: '#ECFEFF',
    }
  },
  {
    name: 'Gris Elegante',
    theme: {
      primary: '#6B7280',
      secondary: '#4B5563',
      accent: '#9CA3AF',
      sidebar: '#111827',
      sidebarText: '#F9FAFB',
    }
  },
]

// ====================================
// OBTENER CONFIGURACIÓN DE LA EMPRESA
// ====================================
export async function getCompanyCustomization(companyId: string): Promise<CompanyCustomization | null> {
  // Validar que companyId no esté vacío
  if (!companyId || companyId.trim() === '') {
    console.warn('getCompanyCustomization: companyId is empty, returning defaults')
    return null
  }

  const { data, error } = await supabase
    .from('company_customizations')
    .select('*')
    .eq('company_id', companyId)
    .single()

  if (error) {
    // Si no existe, retornar null (se creará cuando el admin personalice)
    console.log('No customization found for company, using defaults')
    return null
  }

  return data as CompanyCustomization
}

// ====================================
// CREAR/ACTUALIZAR CONFIGURACIÓN
// ====================================
export async function saveCompanyCustomization(
  companyId: string,
  customization: Partial<CompanyCustomization>
): Promise<CompanyCustomization> {
  // Validar que companyId no esté vacío
  if (!companyId || companyId.trim() === '') {
    throw new Error('companyId es requerido para guardar la configuración')
  }

  // Verificar si ya existe
  const existing = await getCompanyCustomization(companyId)

  if (existing) {
    // Actualizar
    const { data, error } = await supabase
      .from('company_customizations')
      .update({
        ...customization,
        updated_at: new Date().toISOString(),
      })
      .eq('company_id', companyId)
      .select()
      .single()

    if (error) {
      console.error('Error updating customization:', error)
      throw error
    }

    return data as CompanyCustomization
  } else {
    // Crear nuevo
    const newCustomization: Omit<CompanyCustomization, 'id' | 'created_at' | 'updated_at'> = {
      company_id: companyId,
      logo_url: customization.logo_url || null,
      font_family: customization.font_family || 'Inter',
      color_theme: customization.color_theme || DEFAULT_COLOR_THEME,
      widgets_config: customization.widgets_config || DEFAULT_WIDGETS,
      sidebar_config: customization.sidebar_config || DEFAULT_SIDEBAR,
      show_welcome_modal: customization.show_welcome_modal ?? true,
    }

    const { data, error } = await supabase
      .from('company_customizations')
      .insert(newCustomization)
      .select()
      .single()

    if (error) {
      console.error('Error creating customization:', error)
      throw error
    }

    return data as CompanyCustomization
  }
}

// ====================================
// SUBIR LOGO
// ====================================
export async function uploadCompanyLogo(
  companyId: string,
  file: File
): Promise<string> {
  // Validar que companyId no esté vacío
  if (!companyId || companyId.trim() === '') {
    throw new Error('companyId es requerido para subir el logo')
  }

  const fileExt = file.name.split('.').pop()
  const fileName = `${companyId}/logo-${Date.now()}.${fileExt}`
  
  const { data, error } = await supabase.storage
    .from('company-logos')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: true,
    })

  if (error) {
    console.error('Error uploading logo:', error)
    throw error
  }

  // Obtener URL pública
  const { data: urlData } = supabase.storage
    .from('company-logos')
    .getPublicUrl(data.path)

  return urlData.publicUrl
}

// ====================================
// MARCAR MODAL DE BIENVENIDA COMO VISTO
// ====================================
export async function markWelcomeModalSeen(companyId: string): Promise<void> {
  // Validar que companyId no esté vacío
  if (!companyId || companyId.trim() === '') {
    console.warn('markWelcomeModalSeen: companyId is empty, skipping')
    return
  }
  
  await saveCompanyCustomization(companyId, { show_welcome_modal: false })
}
