-- =====================================================
-- LIMPIAR DATOS INVÁLIDOS EN REQUESTS
-- =====================================================

-- PASO 1: Ver qué datos están causando el problema
SELECT 
    r.id,
    r.employee_id,
    r.resolved_by,
    r.status,
    CASE 
        WHEN e.id IS NULL THEN 'NO EXISTE EN EMPLOYEES'
        ELSE 'OK'
    END as employee_status,
    CASE 
        WHEN r.resolved_by IS NOT NULL AND resolver.id IS NULL THEN 'NO EXISTE EN EMPLOYEES'
        WHEN r.resolved_by IS NULL THEN 'NULL (OK)'
        ELSE 'OK'
    END as resolver_status
FROM requests r
LEFT JOIN employees e ON r.employee_id = e.id
LEFT JOIN employees resolver ON r.resolved_by = resolver.id
WHERE e.id IS NULL OR (r.resolved_by IS NOT NULL AND resolver.id IS NULL);

-- PASO 2: Limpiar resolved_by que no existen en employees
-- Esto pone NULL en resolved_by donde el ID no existe en employees
UPDATE requests
SET resolved_by = NULL
WHERE resolved_by IS NOT NULL
  AND resolved_by NOT IN (SELECT id FROM employees);

-- PASO 3: Opcional - Eliminar requests huérfanas (employee_id no existe)
-- CUIDADO: Esto elimina datos. Solo ejecutar si estás seguro.
-- DELETE FROM requests
-- WHERE employee_id NOT IN (SELECT id FROM employees);

-- O mejor: Actualizar employee_id a NULL si no existe (si la columna lo permite)
-- UPDATE requests
-- SET employee_id = NULL
-- WHERE employee_id NOT IN (SELECT id FROM employees);

-- PASO 4: Verificar que ya no hay datos inválidos
SELECT 
    COUNT(*) as total_requests,
    COUNT(CASE WHEN employee_id NOT IN (SELECT id FROM employees) THEN 1 END) as invalid_employee_ids,
    COUNT(CASE WHEN resolved_by IS NOT NULL AND resolved_by NOT IN (SELECT id FROM employees) THEN 1 END) as invalid_resolver_ids
FROM requests;

-- PASO 5: Ahora sí, crear las foreign keys
ALTER TABLE requests DROP CONSTRAINT IF EXISTS requests_employee_id_fkey;
ALTER TABLE requests DROP CONSTRAINT IF EXISTS requests_resolved_by_fkey;
ALTER TABLE requests DROP CONSTRAINT IF EXISTS requests_request_type_id_fkey;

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

-- PASO 6: Verificar que se crearon correctamente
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

-- ✅ Si todo salió bien, deberías ver 3 foreign keys creadas






