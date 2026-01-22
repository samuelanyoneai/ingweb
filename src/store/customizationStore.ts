import { create } from 'zustand'
import * as customizationApi from '../api/customization'
import type { 
  CompanyCustomization, 
  ColorTheme, 
  FontFamily, 
  WidgetConfig,
  SidebarItemConfig
} from '../api/customization'

type CustomizationState = {
  // Datos
  customization: CompanyCustomization | null
  isLoading: boolean
  error: string | null
  
  // UI
  isCustomizationPanelOpen: boolean
  showWelcomeModal: boolean
  
  // Acciones
  loadCustomization: (companyId: string) => Promise<void>
  saveCustomization: (companyId: string, updates: Partial<CompanyCustomization>) => Promise<void>
  setColorTheme: (companyId: string, theme: ColorTheme) => Promise<void>
  setFontFamily: (companyId: string, font: FontFamily) => Promise<void>
  setLogoUrl: (companyId: string, url: string | null) => Promise<void>
  updateWidgets: (companyId: string, widgets: WidgetConfig[]) => Promise<void>
  toggleWidgetVisibility: (companyId: string, widgetId: string) => Promise<void>
  reorderWidgets: (companyId: string, fromIndex: number, toIndex: number) => Promise<void>
  markWelcomeModalSeen: (companyId: string) => Promise<void>
  
  // Sidebar Actions
  updateSidebarConfig: (companyId: string, items: SidebarItemConfig[]) => Promise<void>
  toggleSidebarItemVisibility: (companyId: string, itemId: string) => Promise<void>
  reorderSidebarItems: (companyId: string, fromIndex: number, toIndex: number) => Promise<void>
  
  // UI Actions
  openCustomizationPanel: () => void
  closeCustomizationPanel: () => void
  setShowWelcomeModal: (show: boolean) => void
  
  // Helpers
  getEffectiveCustomization: () => CompanyCustomization
  applyStyles: () => void
  resetCustomization: () => void
}

const DEFAULT_CUSTOMIZATION: CompanyCustomization = {
  company_id: '',
  logo_url: null,
  font_family: 'Inter',
  color_theme: customizationApi.DEFAULT_COLOR_THEME,
  widgets_config: customizationApi.DEFAULT_WIDGETS,
  sidebar_config: customizationApi.DEFAULT_SIDEBAR,
  show_welcome_modal: true,
}

export const useCustomizationStore = create<CustomizationState>((set, get) => ({
  customization: null,
  isLoading: false,
  error: null,
  isCustomizationPanelOpen: false,
  showWelcomeModal: false,

  loadCustomization: async (companyId: string) => {
    // Si no hay companyId, usar valores por defecto
    if (!companyId || companyId.trim() === '') {
      console.warn('loadCustomization: companyId is empty, using defaults')
      set({ 
        customization: null,
        showWelcomeModal: false, // No mostrar modal si no hay empresa
        isLoading: false 
      })
      get().applyStyles()
      return
    }

    try {
      set({ isLoading: true, error: null })
      const data = await customizationApi.getCompanyCustomization(companyId)
      
      if (data) {
        set({ 
          customization: data,
          showWelcomeModal: data.show_welcome_modal,
          isLoading: false 
        })
      } else {
        // No hay configuración, mostrar modal de bienvenida
        set({ 
          customization: null,
          showWelcomeModal: true,
          isLoading: false 
        })
      }
      
      // Aplicar estilos al cargar
      get().applyStyles()
    } catch (error: any) {
      console.error('Error loading customization:', error)
      set({ error: error.message, isLoading: false })
    }
  },

  saveCustomization: async (companyId: string, updates: Partial<CompanyCustomization>) => {
    try {
      set({ isLoading: true, error: null })
      const data = await customizationApi.saveCompanyCustomization(companyId, updates)
      set({ customization: data, isLoading: false })
      get().applyStyles()
    } catch (error: any) {
      console.error('Error saving customization:', error)
      set({ error: error.message, isLoading: false })
      throw error
    }
  },

  setColorTheme: async (companyId: string, theme: ColorTheme) => {
    const current = get().customization || DEFAULT_CUSTOMIZATION
    await get().saveCustomization(companyId, {
      ...current,
      color_theme: theme,
    })
  },

  setFontFamily: async (companyId: string, font: FontFamily) => {
    const current = get().customization || DEFAULT_CUSTOMIZATION
    await get().saveCustomization(companyId, {
      ...current,
      font_family: font,
    })
  },

  setLogoUrl: async (companyId: string, url: string | null) => {
    const current = get().customization || DEFAULT_CUSTOMIZATION
    await get().saveCustomization(companyId, {
      ...current,
      logo_url: url,
    })
  },

  updateWidgets: async (companyId: string, widgets: WidgetConfig[]) => {
    const current = get().customization || DEFAULT_CUSTOMIZATION
    await get().saveCustomization(companyId, {
      ...current,
      widgets_config: widgets,
    })
  },

  toggleWidgetVisibility: async (companyId: string, widgetId: string) => {
    const current = get().customization || DEFAULT_CUSTOMIZATION
    const widgets = [...(current.widgets_config || customizationApi.DEFAULT_WIDGETS)]
    const index = widgets.findIndex(w => w.id === widgetId)
    
    if (index !== -1) {
      widgets[index] = { ...widgets[index], visible: !widgets[index].visible }
      await get().updateWidgets(companyId, widgets)
    }
  },

  reorderWidgets: async (companyId: string, fromIndex: number, toIndex: number) => {
    const current = get().customization || DEFAULT_CUSTOMIZATION
    const widgets = [...(current.widgets_config || customizationApi.DEFAULT_WIDGETS)]
    
    const [removed] = widgets.splice(fromIndex, 1)
    widgets.splice(toIndex, 0, removed)
    
    // Actualizar orden
    const reorderedWidgets = widgets.map((w, i) => ({ ...w, order: i + 1 }))
    await get().updateWidgets(companyId, reorderedWidgets)
  },

  // ========== SIDEBAR ACTIONS ==========
  updateSidebarConfig: async (companyId: string, items: SidebarItemConfig[]) => {
    const current = get().customization || DEFAULT_CUSTOMIZATION
    await get().saveCustomization(companyId, {
      ...current,
      sidebar_config: items,
    })
  },

  toggleSidebarItemVisibility: async (companyId: string, itemId: string) => {
    const current = get().customization || DEFAULT_CUSTOMIZATION
    const items = [...(current.sidebar_config || customizationApi.DEFAULT_SIDEBAR)]
    const index = items.findIndex(item => item.id === itemId)
    
    if (index !== -1) {
      items[index] = { ...items[index], visible: !items[index].visible }
      await get().updateSidebarConfig(companyId, items)
    }
  },

  reorderSidebarItems: async (companyId: string, fromIndex: number, toIndex: number) => {
    const current = get().customization || DEFAULT_CUSTOMIZATION
    const items = [...(current.sidebar_config || customizationApi.DEFAULT_SIDEBAR)]
    
    const [removed] = items.splice(fromIndex, 1)
    items.splice(toIndex, 0, removed)
    
    // Actualizar orden
    const reorderedItems = items.map((item, i) => ({ ...item, order: i + 1 }))
    await get().updateSidebarConfig(companyId, reorderedItems)
  },

  markWelcomeModalSeen: async (companyId: string) => {
    set({ showWelcomeModal: false })
    await customizationApi.markWelcomeModalSeen(companyId)
  },

  openCustomizationPanel: () => set({ isCustomizationPanelOpen: true }),
  closeCustomizationPanel: () => set({ isCustomizationPanelOpen: false }),
  setShowWelcomeModal: (show: boolean) => set({ showWelcomeModal: show }),

  getEffectiveCustomization: () => {
    const { customization } = get()
    return customization || DEFAULT_CUSTOMIZATION
  },

  // Función interna para aplicar estilos CSS
  applyStyles: () => {
    const customization = get().getEffectiveCustomization()
    const root = document.documentElement
    
    // Aplicar colores
    const { color_theme } = customization
    root.style.setProperty('--color-primary', color_theme.primary)
    root.style.setProperty('--color-secondary', color_theme.secondary)
    root.style.setProperty('--color-accent', color_theme.accent)
    root.style.setProperty('--color-sidebar', color_theme.sidebar)
    root.style.setProperty('--color-sidebar-text', color_theme.sidebarText)
    
    // Aplicar fuente
    root.style.setProperty('--font-family', customization.font_family)
    
    // Cargar fuente de Google Fonts si no es Inter (que ya viene)
    const fontName = customization.font_family.replace(/\s+/g, '+')
    const existingLink = document.getElementById('custom-google-font')
    
    if (existingLink) {
      existingLink.remove()
    }
    
    if (customization.font_family !== 'Inter') {
      const link = document.createElement('link')
      link.id = 'custom-google-font'
      link.href = `https://fonts.googleapis.com/css2?family=${fontName}:wght@300;400;500;600;700&display=swap`
      link.rel = 'stylesheet'
      document.head.appendChild(link)
    }
  },

  // Reiniciar el store cuando cambia el usuario
  resetCustomization: () => {
    set({
      customization: null,
      isLoading: false,
      error: null,
      isCustomizationPanelOpen: false,
      showWelcomeModal: false,
    })
    // Aplicar estilos por defecto
    const root = document.documentElement
    root.style.setProperty('--color-primary', customizationApi.DEFAULT_COLOR_THEME.primary)
    root.style.setProperty('--color-secondary', customizationApi.DEFAULT_COLOR_THEME.secondary)
    root.style.setProperty('--color-accent', customizationApi.DEFAULT_COLOR_THEME.accent)
    root.style.setProperty('--color-sidebar', customizationApi.DEFAULT_COLOR_THEME.sidebar)
    root.style.setProperty('--color-sidebar-text', customizationApi.DEFAULT_COLOR_THEME.sidebarText)
    root.style.setProperty('--font-family', 'Inter')
  },
}))

export default useCustomizationStore
