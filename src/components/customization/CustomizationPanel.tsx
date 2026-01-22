import { useState, useRef } from 'react'
import { 
  X, 
  Palette, 
  Type, 
  Image, 
  LayoutGrid, 
  Check,
  Upload,
  GripVertical,
  Eye,
  EyeOff,
  Loader2,
  Menu,
  Home,
  List,
  Clock,
  FileText,
  Users,
  BarChart2,
  Calendar,
  Bell,
  Settings
} from 'lucide-react'
import { useCustomizationStore } from '../../store/customizationStore'
import { useAppStore } from '../../store/appStore'
import { 
  AVAILABLE_FONTS, 
  PRESET_COLOR_THEMES,
  DEFAULT_SIDEBAR,
  uploadCompanyLogo,
  type ColorTheme,
  type FontFamily
} from '../../api/customization'

type Tab = 'colors' | 'fonts' | 'logo' | 'widgets' | 'sidebar'

// Mapa de iconos para el sidebar
const SIDEBAR_ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  Home,
  List,
  Clock,
  FileText,
  Users,
  BarChart2,
  Calendar,
  Bell,
  Settings,
}

const CustomizationPanel = () => {
  const { user } = useAppStore()
  const { 
    isCustomizationPanelOpen, 
    closeCustomizationPanel,
    setColorTheme,
    setFontFamily,
    setLogoUrl,
    toggleWidgetVisibility,
    reorderWidgets,
    toggleSidebarItemVisibility,
    reorderSidebarItems,
    getEffectiveCustomization,
    isLoading
  } = useCustomizationStore()
  
  const [activeTab, setActiveTab] = useState<Tab>('colors')
  const [customColors, setCustomColors] = useState<ColorTheme | null>(null)
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [draggedWidget, setDraggedWidget] = useState<number | null>(null)
  const [draggedSidebarItem, setDraggedSidebarItem] = useState<number | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  if (!isCustomizationPanelOpen) return null

  const effectiveCustomization = getEffectiveCustomization()
  const companyId = user?.companyId

  // Si no hay companyId, mostrar mensaje de error
  if (!companyId) {
    return (
      <>
        <div 
          className="fixed inset-0 bg-black/30 z-40 transition-opacity"
          onClick={closeCustomizationPanel}
        />
        <div className="fixed right-0 top-0 h-full w-full sm:w-96 bg-white shadow-2xl z-50 flex flex-col animate-slide-in-right">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-bold text-gray-800">Personalizar</h2>
            <button
              onClick={closeCustomizationPanel}
              className="text-gray-400 hover:text-gray-600 transition-colors p-1"
            >
              <X size={24} />
            </button>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center p-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Palette size={32} className="text-amber-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                Empresa no configurada
              </h3>
              <p className="text-gray-500 mb-4">
                Tu cuenta no está asociada a ninguna empresa. 
                Contacta al administrador del sistema para resolver este problema.
              </p>
              <button
                onClick={closeCustomizationPanel}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
        <style>{`
          @keyframes slide-in-right {
            from { transform: translateX(100%); }
            to { transform: translateX(0); }
          }
          .animate-slide-in-right {
            animation: slide-in-right 0.3s ease-out;
          }
        `}</style>
      </>
    )
  }

  // Handlers
  const handlePresetTheme = async (theme: ColorTheme) => {
    await setColorTheme(companyId, theme)
  }

  const handleCustomColor = (key: keyof ColorTheme, value: string) => {
    const current = customColors || effectiveCustomization.color_theme
    setCustomColors({ ...current, [key]: value })
  }

  const applyCustomColors = async () => {
    if (!customColors) return
    await setColorTheme(companyId, customColors)
    setCustomColors(null)
  }

  const handleFontChange = async (font: FontFamily) => {
    await setFontFamily(companyId, font)
  }

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setUploadingLogo(true)
      const url = await uploadCompanyLogo(companyId, file)
      await setLogoUrl(companyId, url)
    } catch (error) {
      console.error('Error uploading logo:', error)
      alert('Error al subir el logo. Intenta de nuevo.')
    } finally {
      setUploadingLogo(false)
    }
  }

  const handleRemoveLogo = async () => {
    await setLogoUrl(companyId, null)
  }

  const handleWidgetToggle = async (widgetId: string) => {
    await toggleWidgetVisibility(companyId, widgetId)
  }

  const handleDragStart = (index: number) => {
    setDraggedWidget(index)
  }

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    if (draggedWidget === null || draggedWidget === index) return
  }

  const handleDrop = async (index: number) => {
    if (draggedWidget === null) return
    await reorderWidgets(companyId, draggedWidget, index)
    setDraggedWidget(null)
  }

  // Sidebar handlers
  const handleSidebarItemToggle = async (itemId: string) => {
    await toggleSidebarItemVisibility(companyId, itemId)
  }

  const handleSidebarDragStart = (index: number) => {
    setDraggedSidebarItem(index)
  }

  const handleSidebarDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    if (draggedSidebarItem === null || draggedSidebarItem === index) return
  }

  const handleSidebarDrop = async (index: number) => {
    if (draggedSidebarItem === null) return
    await reorderSidebarItems(companyId, draggedSidebarItem, index)
    setDraggedSidebarItem(null)
  }

  // Obtener la configuración del sidebar (usar default si no existe)
  const sidebarItems = effectiveCustomization.sidebar_config || DEFAULT_SIDEBAR

  const tabs: { id: Tab; label: string; icon: typeof Palette }[] = [
    { id: 'colors', label: 'Colores', icon: Palette },
    { id: 'fonts', label: 'Fuentes', icon: Type },
    { id: 'logo', label: 'Logo', icon: Image },
    { id: 'widgets', label: 'Widgets', icon: LayoutGrid },
    { id: 'sidebar', label: 'Menú', icon: Menu },
  ]

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black/30 z-40 transition-opacity"
        onClick={closeCustomizationPanel}
      />
      
      {/* Panel */}
      <div className="fixed right-0 top-0 h-full w-full sm:w-96 bg-white shadow-2xl z-50 flex flex-col animate-slide-in-right">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-800">Personalizar</h2>
          <button
            onClick={closeCustomizationPanel}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1"
          >
            <X size={24} />
          </button>
        </div>
        
        {/* Tabs */}
        <div className="flex border-b border-gray-200 px-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex flex-col items-center py-3 px-2 transition-colors ${
                activeTab === tab.id
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <tab.icon size={20} />
              <span className="text-xs mt-1">{tab.label}</span>
            </button>
          ))}
        </div>
        
        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          
          {/* Colors Tab */}
          {activeTab === 'colors' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Temas Predefinidos</h3>
                <div className="grid grid-cols-2 gap-3">
                  {PRESET_COLOR_THEMES.map((preset) => (
                    <button
                      key={preset.name}
                      onClick={() => handlePresetTheme(preset.theme)}
                      className={`relative p-3 rounded-xl border-2 transition-all ${
                        effectiveCustomization.color_theme.primary === preset.theme.primary
                          ? 'border-indigo-500 shadow-md'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex gap-1 mb-2">
                        <div 
                          className="w-6 h-6 rounded-full"
                          style={{ backgroundColor: preset.theme.primary }}
                        />
                        <div 
                          className="w-6 h-6 rounded-full"
                          style={{ backgroundColor: preset.theme.secondary }}
                        />
                        <div 
                          className="w-6 h-6 rounded-full"
                          style={{ backgroundColor: preset.theme.sidebar }}
                        />
                      </div>
                      <span className="text-xs font-medium text-gray-700">{preset.name}</span>
                      {effectiveCustomization.color_theme.primary === preset.theme.primary && (
                        <div className="absolute top-2 right-2">
                          <Check size={14} className="text-indigo-600" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="border-t pt-6">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Colores Personalizados</h3>
                <div className="space-y-4">
                  {[
                    { key: 'primary' as const, label: 'Color Principal' },
                    { key: 'secondary' as const, label: 'Color Secundario' },
                    { key: 'accent' as const, label: 'Color de Acento' },
                    { key: 'sidebar' as const, label: 'Fondo Sidebar' },
                    { key: 'sidebarText' as const, label: 'Texto Sidebar' },
                  ].map(({ key, label }) => (
                    <div key={key} className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{label}</span>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={(customColors || effectiveCustomization.color_theme)[key]}
                          onChange={(e) => handleCustomColor(key, e.target.value)}
                          className="w-10 h-10 rounded-lg cursor-pointer border border-gray-300"
                        />
                        <span className="text-xs text-gray-400 w-16">
                          {(customColors || effectiveCustomization.color_theme)[key]}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                
                {customColors && (
                  <button
                    onClick={applyCustomColors}
                    disabled={isLoading}
                    className="w-full mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
                  >
                    {isLoading ? 'Aplicando...' : 'Aplicar Colores'}
                  </button>
                )}
              </div>
            </div>
          )}
          
          {/* Fonts Tab */}
          {activeTab === 'fonts' && (
            <div className="space-y-3">
              <p className="text-sm text-gray-500 mb-4">
                Selecciona la tipografia que mejor represente tu marca.
              </p>
              {AVAILABLE_FONTS.map((font) => (
                <button
                  key={font.value}
                  onClick={() => handleFontChange(font.value)}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all ${
                    effectiveCustomization.font_family === font.value
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  style={{ fontFamily: font.value }}
                >
                  <div>
                    <span className="text-lg font-medium text-gray-800">{font.label}</span>
                    <p className="text-sm text-gray-500">{font.preview}</p>
                  </div>
                  {effectiveCustomization.font_family === font.value && (
                    <Check size={20} className="text-indigo-600" />
                  )}
                </button>
              ))}
            </div>
          )}
          
          {/* Logo Tab */}
          {activeTab === 'logo' && (
            <div className="space-y-6">
              <p className="text-sm text-gray-500">
                Sube el logo de tu empresa para reemplazar el logo por defecto en el sidebar.
              </p>
              
              {/* Vista previa actual */}
              <div className="bg-gray-100 rounded-xl p-6 flex flex-col items-center">
                <span className="text-xs text-gray-500 mb-3">Vista previa</span>
                <div 
                  className="w-32 h-32 rounded-xl flex items-center justify-center overflow-hidden"
                  style={{ backgroundColor: effectiveCustomization.color_theme.sidebar }}
                >
                  {effectiveCustomization.logo_url ? (
                    <img 
                      src={effectiveCustomization.logo_url} 
                      alt="Logo" 
                      className="w-full h-full object-contain p-2"
                    />
                  ) : (
                    <span 
                      className="text-4xl font-bold"
                      style={{ color: effectiveCustomization.color_theme.sidebarText }}
                    >
                      {user?.companyName?.[0] || 'P'}
                    </span>
                  )}
                </div>
              </div>
              
              {/* Botones */}
              <div className="space-y-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
                
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingLogo}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50"
                >
                  {uploadingLogo ? (
                    <>
                      <Loader2 size={20} className="animate-spin" />
                      Subiendo...
                    </>
                  ) : (
                    <>
                      <Upload size={20} />
                      Subir Logo
                    </>
                  )}
                </button>
                
                {effectiveCustomization.logo_url && (
                  <button
                    onClick={handleRemoveLogo}
                    className="w-full px-4 py-3 text-red-600 bg-red-50 rounded-xl hover:bg-red-100 transition-colors"
                  >
                    Eliminar Logo
                  </button>
                )}
              </div>
              
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <p className="text-sm text-amber-800">
                  <strong>Recomendacion:</strong> Usa una imagen cuadrada (PNG o SVG) con fondo transparente para mejores resultados.
                </p>
              </div>
            </div>
          )}
          
          {/* Widgets Tab */}
          {activeTab === 'widgets' && (
            <div className="space-y-4">
              <p className="text-sm text-gray-500 mb-4">
                Arrastra para reordenar los widgets del dashboard. Usa el interruptor para mostrar u ocultar.
              </p>
              
              <div className="space-y-2">
                {[...effectiveCustomization.widgets_config]
                  .sort((a, b) => a.order - b.order)
                  .map((widget, index) => (
                    <div
                      key={widget.id}
                      draggable
                      onDragStart={() => handleDragStart(index)}
                      onDragOver={(e) => handleDragOver(e, index)}
                      onDrop={() => handleDrop(index)}
                      className={`flex items-center gap-3 p-4 bg-white border-2 rounded-xl cursor-move transition-all ${
                        draggedWidget === index 
                          ? 'border-indigo-500 shadow-lg scale-[1.02]' 
                          : 'border-gray-200 hover:border-gray-300'
                      } ${!widget.visible ? 'opacity-60' : ''}`}
                    >
                      <GripVertical size={20} className="text-gray-400 flex-shrink-0" />
                      
                      <div className="flex-1">
                        <span className="font-medium text-gray-800">{widget.name}</span>
                        <span className="ml-2 text-xs text-gray-400">#{widget.order}</span>
                      </div>
                      
                      <button
                        onClick={() => handleWidgetToggle(widget.id)}
                        className={`p-2 rounded-lg transition-colors ${
                          widget.visible 
                            ? 'bg-green-100 text-green-600 hover:bg-green-200' 
                            : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                        }`}
                      >
                        {widget.visible ? <Eye size={18} /> : <EyeOff size={18} />}
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Sidebar Tab */}
          {activeTab === 'sidebar' && (
            <div className="space-y-4">
              <p className="text-sm text-gray-500 mb-4">
                Arrastra para reordenar los elementos del menú lateral. Puedes ocultar los que no necesites.
              </p>
              
              {/* Vista previa del sidebar */}
              <div 
                className="rounded-xl p-4 mb-4"
                style={{ backgroundColor: effectiveCustomization.color_theme.sidebar }}
              >
                <span 
                  className="text-xs font-medium mb-2 block"
                  style={{ color: effectiveCustomization.color_theme.sidebarText, opacity: 0.7 }}
                >
                  Vista previa
                </span>
                <div className="space-y-1">
                  {[...sidebarItems]
                    .filter(item => item.visible)
                    .sort((a, b) => a.order - b.order)
                    .slice(0, 4)
                    .map((item) => {
                      const IconComponent = SIDEBAR_ICONS[item.icon]
                      return (
                        <div 
                          key={item.id}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm"
                          style={{ 
                            color: effectiveCustomization.color_theme.sidebarText,
                            backgroundColor: `${effectiveCustomization.color_theme.primary}20`
                          }}
                        >
                          {IconComponent && <IconComponent size={16} />}
                          <span>{item.label}</span>
                        </div>
                      )
                    })}
                  {sidebarItems.filter(i => i.visible).length > 4 && (
                    <span 
                      className="text-xs px-3 block"
                      style={{ color: effectiveCustomization.color_theme.sidebarText, opacity: 0.5 }}
                    >
                      +{sidebarItems.filter(i => i.visible).length - 4} más...
                    </span>
                  )}
                </div>
              </div>

              {/* Lista de items */}
              <div className="space-y-2">
                {[...sidebarItems]
                  .sort((a, b) => a.order - b.order)
                  .map((item, index) => {
                    const IconComponent = SIDEBAR_ICONS[item.icon]
                    return (
                      <div
                        key={item.id}
                        draggable
                        onDragStart={() => handleSidebarDragStart(index)}
                        onDragOver={(e) => handleSidebarDragOver(e, index)}
                        onDrop={() => handleSidebarDrop(index)}
                        className={`flex items-center gap-3 p-4 bg-white border-2 rounded-xl cursor-move transition-all ${
                          draggedSidebarItem === index 
                            ? 'border-indigo-500 shadow-lg scale-[1.02]' 
                            : 'border-gray-200 hover:border-gray-300'
                        } ${!item.visible ? 'opacity-60' : ''}`}
                      >
                        <GripVertical size={20} className="text-gray-400 flex-shrink-0" />
                        
                        <div 
                          className="w-8 h-8 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: effectiveCustomization.color_theme.primary + '20' }}
                        >
                          {IconComponent && (
                            <IconComponent 
                              size={18} 
                              className="text-indigo-600"
                            />
                          )}
                        </div>
                        
                        <div className="flex-1">
                          <span className="font-medium text-gray-800">{item.label}</span>
                          <span className="ml-2 text-xs text-gray-400">#{item.order}</span>
                        </div>
                        
                        <button
                          onClick={() => handleSidebarItemToggle(item.id)}
                          className={`p-2 rounded-lg transition-colors ${
                            item.visible 
                              ? 'bg-green-100 text-green-600 hover:bg-green-200' 
                              : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                          }`}
                        >
                          {item.visible ? <Eye size={18} /> : <EyeOff size={18} />}
                        </button>
                      </div>
                    )
                  })}
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                <p className="text-sm text-blue-800">
                  <strong>Nota:</strong> Los cambios se reflejan inmediatamente en el menú lateral. El elemento "Inicio" siempre estará visible.
                </p>
              </div>
            </div>
          )}
        </div>
        
        {/* Footer */}
        <div className="border-t border-gray-200 px-6 py-4">
          <p className="text-xs text-gray-500 text-center">
            Los cambios se aplican automaticamente y solo afectan a tu empresa.
          </p>
        </div>
      </div>
      
      <style>{`
        @keyframes slide-in-right {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }
        .animate-slide-in-right {
          animation: slide-in-right 0.3s ease-out;
        }
      `}</style>
    </>
  )
}

export default CustomizationPanel
