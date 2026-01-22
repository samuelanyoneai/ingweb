-- =====================================================
-- VERIFICAR Y CORREGIR FOREIGN KEYS
-- =====================================================

-- 1. Verificar foreign keys existentes en la tabla requests
SELECT
    tc.constraint_name,
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
  AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
  AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY' 
  AND tc.table_name = 'requests'
  AND tc.table_schema = 'public';

-- 2. Si no existen las foreign keys, crearlas
-- (Primero eliminamos las existentes si hay problemas)

-- Eliminar constraints antiguos si existen (ignorar errores si no existen)
ALTER TABLE requests DROP CONSTRAINT IF EXISTS requests_employee_id_fkey;
ALTER TABLE requests DROP CONSTRAINT IF EXISTS requests_resolved_by_fkey;
ALTER TABLE requests DROP CONSTRAINT IF EXISTS requests_request_type_id_fkey;

-- Crear las foreign keys correctamente
ALTER TABLE requests
  ADD CONSTRAINT requests_employee_id_fkey 
  FOREIGN KEY (employee_id) 
  REFERENCES employees(id) 
  ON DELETE CASCADE;

ALTER TABLE requests
  ADD CONSTRAINT requests_resolved_by_fkey 
  FOREIGN KEY (resolved_by) 
  REFERENCES employees(id) 
  ON DELETE SET NULL;

ALTER TABLE requests
  ADD CONSTRAINT requests_request_type_id_fkey 
  FOREIGN KEY (request_type_id) 
  REFERENCES request_types(id) 
  ON DELETE CASCADE;

-- 3. Verificar que se crearon correctamente
SELECT
    tc.constraint_name,
    kcu.column_name,
    ccu.table_name AS references_table,
    ccu.column_name AS references_column
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY' 
  AND tc.table_name = 'requests'
  AND tc.table_schema = 'public'
ORDER BY tc.constraint_name;

-- 4. NOTA: El error puede ser porque resolved_by apunta a employees.id
-- pero en la lógica del código se está pasando user_id
-- Vamos a verificar la estructura de la tabla

SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name = 'requests' 
  AND table_schema = 'public'
ORDER BY ordinal_position;

