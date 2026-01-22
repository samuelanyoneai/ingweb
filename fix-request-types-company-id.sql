-- =====================================================
-- AGREGAR COMPANY_ID A REQUEST_TYPES
-- =====================================================

-- 1. Agregar columna company_id a request_types
ALTER TABLE request_types ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES companies(id) ON DELETE CASCADE;

-- 2. Actualizar request_types existentes para asociarlos a la empresa demo
-- (Asumiendo que ya tienes una empresa registrada)
-- Primero, obtenemos el ID de la primera empresa activa
DO $$
DECLARE
  first_company_id UUID;
BEGIN
  SELECT id INTO first_company_id FROM companies WHERE is_active = true ORDER BY created_at LIMIT 1;
  
  IF first_company_id IS NOT NULL THEN
    -- Actualizar todos los request_types sin company_id
    UPDATE request_types 
    SET company_id = first_company_id 
    WHERE company_id IS NULL;
  END IF;
END $$;

-- 3. Crear índice para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_request_types_company_id ON request_types(company_id);

-- 4. IMPORTANTE: Ahora cada vez que se cree una empresa, se deben crear los request_types por defecto
-- Insertar tipos de solicitud por defecto para cada empresa que no los tenga
-- Estos se crearán automáticamente cuando se registre una nueva empresa en el código

COMMENT ON COLUMN request_types.company_id IS 'ID de la empresa a la que pertenece este tipo de solicitud';

