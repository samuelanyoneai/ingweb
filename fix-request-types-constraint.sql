-- =====================================================
-- ARREGLAR CONSTRAINT DE REQUEST_TYPES
-- =====================================================

-- El problema: La constraint única en 'code' impide que múltiples empresas
-- tengan el mismo código (ej: todas quieren tener "VACATION")

-- Solución: Eliminar la constraint única del code y crear una nueva
-- que combine company_id + code (para permitir que cada empresa tenga sus propios códigos)

-- 1. Eliminar la constraint única existente en 'code'
ALTER TABLE request_types DROP CONSTRAINT IF EXISTS request_types_code_key;

-- 2. Crear una nueva constraint única que combine company_id + code
-- Esto permite que cada empresa tenga su propio set de códigos
ALTER TABLE request_types 
ADD CONSTRAINT request_types_company_code_unique 
UNIQUE (company_id, code);

-- 3. Ahora sí, crear los request types por defecto para cada empresa
DO $$
DECLARE
  company_record RECORD;
  existing_count INTEGER;
BEGIN
  FOR company_record IN 
    SELECT id, name FROM companies WHERE is_active = true
  LOOP
    SELECT COUNT(*) INTO existing_count
    FROM request_types
    WHERE company_id = company_record.id;
    
    IF existing_count = 0 THEN
      INSERT INTO request_types (code, name, description, company_id) VALUES
        ('VACATION', 'Vacaciones', 'Solicitud de días de vacaciones', company_record.id),
        ('SICK', 'Enfermedad', 'Permiso por enfermedad', company_record.id),
        ('PERSONAL', 'Permiso Personal', 'Permiso por asuntos personales', company_record.id),
        ('MATERNITY', 'Maternidad', 'Licencia de maternidad', company_record.id),
        ('PATERNITY', 'Paternidad', 'Licencia de paternidad', company_record.id),
        ('STUDY', 'Estudios', 'Permiso para estudios', company_record.id),
        ('BEREAVEMENT', 'Duelo', 'Permiso por fallecimiento de familiar', company_record.id);
      
      RAISE NOTICE '✅ Request types creados para: %', company_record.name;
    ELSE
      RAISE NOTICE '⏭️  % ya tiene request types', company_record.name;
    END IF;
  END LOOP;
END $$;

-- Verificar
SELECT 
  c.name as empresa,
  COUNT(rt.id) as tipos_solicitud
FROM companies c
LEFT JOIN request_types rt ON c.id = rt.company_id
WHERE c.is_active = true
GROUP BY c.name
ORDER BY c.name;

