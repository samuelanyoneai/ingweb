-- =====================================================
-- AGREGAR COLUMNA sidebar_config A company_customizations
-- =====================================================
-- Ejecuta este script si ya tienes la tabla company_customizations creada

-- Agregar la columna sidebar_config con valores por defecto
ALTER TABLE company_customizations 
ADD COLUMN IF NOT EXISTS sidebar_config JSONB DEFAULT '[
  {"id": "inicio", "label": "Inicio", "to": "/", "icon": "Home", "visible": true, "order": 1},
  {"id": "tareas", "label": "Gestión de Tareas", "to": "/tareas", "icon": "List", "visible": true, "order": 2},
  {"id": "asistencia", "label": "Asistencia", "to": "/asistencia", "icon": "Clock", "visible": true, "order": 3},
  {"id": "permisos", "label": "Permisos", "to": "/permisos", "icon": "FileText", "visible": true, "order": 4},
  {"id": "personal", "label": "Personal", "to": "/personal", "icon": "Users", "visible": true, "order": 5},
  {"id": "reportes", "label": "Reportes", "to": "/reportes", "icon": "BarChart2", "visible": true, "order": 6},
  {"id": "calendario", "label": "Calendario", "to": "/calendario", "icon": "Calendar", "visible": true, "order": 7},
  {"id": "notificaciones", "label": "Notificaciones", "to": "/notificaciones", "icon": "Bell", "visible": true, "order": 8},
  {"id": "configuracion", "label": "Configuración", "to": "/configuracion", "icon": "Settings", "visible": true, "order": 9}
]'::jsonb;

-- Agregar comentario descriptivo
COMMENT ON COLUMN company_customizations.sidebar_config IS 'Configuración del menú lateral (orden y visibilidad de elementos)';

-- Actualizar registros existentes que tengan NULL en sidebar_config
UPDATE company_customizations 
SET sidebar_config = '[
  {"id": "inicio", "label": "Inicio", "to": "/", "icon": "Home", "visible": true, "order": 1},
  {"id": "tareas", "label": "Gestión de Tareas", "to": "/tareas", "icon": "List", "visible": true, "order": 2},
  {"id": "asistencia", "label": "Asistencia", "to": "/asistencia", "icon": "Clock", "visible": true, "order": 3},
  {"id": "permisos", "label": "Permisos", "to": "/permisos", "icon": "FileText", "visible": true, "order": 4},
  {"id": "personal", "label": "Personal", "to": "/personal", "icon": "Users", "visible": true, "order": 5},
  {"id": "reportes", "label": "Reportes", "to": "/reportes", "icon": "BarChart2", "visible": true, "order": 6},
  {"id": "calendario", "label": "Calendario", "to": "/calendario", "icon": "Calendar", "visible": true, "order": 7},
  {"id": "notificaciones", "label": "Notificaciones", "to": "/notificaciones", "icon": "Bell", "visible": true, "order": 8},
  {"id": "configuracion", "label": "Configuración", "to": "/configuracion", "icon": "Settings", "visible": true, "order": 9}
]'::jsonb
WHERE sidebar_config IS NULL;
