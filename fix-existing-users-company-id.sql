-- =====================================================
-- ACTUALIZAR COMPANY_ID DE USUARIOS Y EMPLEADOS EXISTENTES
-- =====================================================

-- Este script asigna automáticamente el company_id a usuarios y empleados
-- que fueron creados antes de implementar multi-tenant

-- 1. Obtener el ID de la primera empresa activa
DO $$
DECLARE
  first_company_id UUID;
BEGIN
  SELECT id INTO first_company_id FROM companies WHERE is_active = true ORDER BY created_at LIMIT 1;
  
  IF first_company_id IS NOT NULL THEN
    -- 2. Actualizar usuarios sin company_id (basándose en sus empleados)
    UPDATE users u
    SET company_id = first_company_id
    WHERE company_id IS NULL
    AND id IN (
      SELECT user_id FROM employees WHERE company_id IS NULL OR company_id = first_company_id
    );
    
    -- 3. Actualizar empleados sin company_id
    UPDATE employees
    SET company_id = first_company_id
    WHERE company_id IS NULL;
    
    -- 4. Actualizar departamentos sin company_id
    UPDATE departments
    SET company_id = first_company_id
    WHERE company_id IS NULL;
    
    -- 5. Actualizar attendances sin company_id
    UPDATE attendances
    SET company_id = first_company_id
    WHERE company_id IS NULL;
    
    -- 6. Actualizar requests sin company_id
    UPDATE requests
    SET company_id = first_company_id
    WHERE company_id IS NULL;
    
    -- 7. Actualizar request_types sin company_id
    UPDATE request_types
    SET company_id = first_company_id
    WHERE company_id IS NULL;
    
    RAISE NOTICE 'Company ID actualizado correctamente para todos los registros existentes';
  ELSE
    RAISE NOTICE 'No se encontró ninguna empresa activa. Por favor, crea una empresa primero.';
  END IF;
END $$;

-- Verificar resultados
SELECT 
  'users' as tabla,
  COUNT(*) FILTER (WHERE company_id IS NOT NULL) as con_company_id,
  COUNT(*) FILTER (WHERE company_id IS NULL) as sin_company_id
FROM users
WHERE id != '00000000-0000-0000-0000-000000000001' -- Excluir SuperAdmin

UNION ALL

SELECT 
  'employees' as tabla,
  COUNT(*) FILTER (WHERE company_id IS NOT NULL) as con_company_id,
  COUNT(*) FILTER (WHERE company_id IS NULL) as sin_company_id
FROM employees

UNION ALL

SELECT 
  'departments' as tabla,
  COUNT(*) FILTER (WHERE company_id IS NOT NULL) as con_company_id,
  COUNT(*) FILTER (WHERE company_id IS NULL) as sin_company_id
FROM departments

UNION ALL

SELECT 
  'attendances' as tabla,
  COUNT(*) FILTER (WHERE company_id IS NOT NULL) as con_company_id,
  COUNT(*) FILTER (WHERE company_id IS NULL) as sin_company_id
FROM attendances

UNION ALL

SELECT 
  'requests' as tabla,
  COUNT(*) FILTER (WHERE company_id IS NOT NULL) as con_company_id,
  COUNT(*) FILTER (WHERE company_id IS NULL) as sin_company_id
FROM requests

UNION ALL

SELECT 
  'request_types' as tabla,
  COUNT(*) FILTER (WHERE company_id IS NOT NULL) as con_company_id,
  COUNT(*) FILTER (WHERE company_id IS NULL) as sin_company_id
FROM request_types;

