-- =====================================================
-- TABLA DE PERSONALIZACIÓN POR EMPRESA (MULTI-TENANT)
-- =====================================================

-- Crear la tabla company_customizations
CREATE TABLE IF NOT EXISTS company_customizations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  logo_url TEXT,
  font_family TEXT DEFAULT 'Inter',
  color_theme JSONB DEFAULT '{
    "primary": "#3B82F6",
    "secondary": "#6366F1",
    "accent": "#8B5CF6",
    "sidebar": "#1F2937",
    "sidebarText": "#F9FAFB"
  }'::jsonb,
  widgets_config JSONB DEFAULT '[
    {"id": "live-status", "name": "Estado del Sistema", "visible": true, "order": 1},
    {"id": "stat-cards", "name": "Tarjetas de Estadísticas", "visible": true, "order": 2},
    {"id": "activity-chart", "name": "Gráfico de Actividad", "visible": true, "order": 3},
    {"id": "widgets-personalizables", "name": "Widgets Personalizables", "visible": true, "order": 4},
    {"id": "detalle-dia", "name": "Detalle del Día", "visible": true, "order": 5}
  ]'::jsonb,
  sidebar_config JSONB DEFAULT '[
    {"id": "inicio", "label": "Inicio", "to": "/", "icon": "Home", "visible": true, "order": 1},
    {"id": "tareas", "label": "Gestión de Tareas", "to": "/tareas", "icon": "List", "visible": true, "order": 2},
    {"id": "asistencia", "label": "Asistencia", "to": "/asistencia", "icon": "Clock", "visible": true, "order": 3},
    {"id": "permisos", "label": "Permisos", "to": "/permisos", "icon": "FileText", "visible": true, "order": 4},
    {"id": "personal", "label": "Personal", "to": "/personal", "icon": "Users", "visible": true, "order": 5},
    {"id": "reportes", "label": "Reportes", "to": "/reportes", "icon": "BarChart2", "visible": true, "order": 6},
    {"id": "calendario", "label": "Calendario", "to": "/calendario", "icon": "Calendar", "visible": true, "order": 7},
    {"id": "notificaciones", "label": "Notificaciones", "to": "/notificaciones", "icon": "Bell", "visible": true, "order": 8},
    {"id": "configuracion", "label": "Configuración", "to": "/configuracion", "icon": "Settings", "visible": true, "order": 9}
  ]'::jsonb,
  show_welcome_modal BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Asegurar que solo hay una configuración por empresa
  CONSTRAINT unique_company_customization UNIQUE (company_id)
);

-- Crear índice para búsquedas rápidas por company_id
CREATE INDEX IF NOT EXISTS idx_customizations_company_id ON company_customizations(company_id);

-- Crear bucket de storage para logos (ejecutar en Supabase Dashboard > Storage)
-- INSERT INTO storage.buckets (id, name, public) VALUES ('company-logos', 'company-logos', true);

-- Comentarios descriptivos
COMMENT ON TABLE company_customizations IS 'Almacena la configuración de personalización visual por empresa (multi-tenant)';
COMMENT ON COLUMN company_customizations.logo_url IS 'URL del logo personalizado de la empresa';
COMMENT ON COLUMN company_customizations.font_family IS 'Familia de fuente seleccionada (Inter, Poppins, Roboto, etc.)';
COMMENT ON COLUMN company_customizations.color_theme IS 'Tema de colores personalizado en formato JSON';
COMMENT ON COLUMN company_customizations.widgets_config IS 'Configuración de widgets (visibilidad y orden)';
COMMENT ON COLUMN company_customizations.sidebar_config IS 'Configuración del menú lateral (orden y visibilidad de elementos)';
COMMENT ON COLUMN company_customizations.show_welcome_modal IS 'Indica si mostrar el modal de bienvenida al admin';

-- =====================================================
-- NOTAS IMPORTANTES
-- =====================================================
-- 1. Esta tabla usa company_id como foreign key a la tabla companies
-- 2. Cada empresa solo puede tener UNA configuración (UNIQUE constraint)
-- 3. Los campos JSONB permiten almacenar estructuras flexibles
-- 4. Para subir logos, necesitas crear un bucket en Supabase Storage:
--    - Ve a Storage en el dashboard de Supabase
--    - Crea un nuevo bucket llamado "company-logos"
--    - Configúralo como público para que las imágenes sean accesibles
