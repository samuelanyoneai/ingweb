-- =====================================================
-- VERIFICAR AISLAMIENTO MULTI-TENANT EN REPORTES
-- =====================================================

-- PASO 1: Ver todas las compañías
SELECT 
    id,
    name,
    ruc,
    created_at
FROM companies
ORDER BY name;

-- PASO 2: Ver empleados por compañía
SELECT 
    c.name AS empresa,
    COUNT(e.id) AS total_empleados,
    STRING_AGG(e.first_name || ' ' || e.last_name, ', ') AS empleados
FROM companies c
LEFT JOIN employees e ON e.company_id = c.id AND e.status = 'active'
GROUP BY c.id, c.name
ORDER BY c.name;

-- PASO 3: Ver departamentos usados por compañía
SELECT 
    c.name AS empresa,
    d.name AS departamento,
    COUNT(e.id) AS empleados_en_dept
FROM companies c
LEFT JOIN employees e ON e.company_id = c.id AND e.status = 'active'
LEFT JOIN departments d ON d.id = e.department_id
WHERE d.id IS NOT NULL
GROUP BY c.id, c.name, d.id, d.name
ORDER BY c.name, d.name;

-- PASO 4: Verificar aislamiento - Empleados por compañía y departamento
SELECT 
    c.name AS empresa,
    c.id AS company_id,
    d.name AS departamento,
    COUNT(e.id) AS total_empleados,
    STRING_AGG(e.first_name || ' ' || e.last_name, ', ') AS empleados
FROM companies c
CROSS JOIN departments d
LEFT JOIN employees e ON e.company_id = c.id 
    AND e.department_id = d.id 
    AND e.status = 'active'
GROUP BY c.id, c.name, d.id, d.name
HAVING COUNT(e.id) > 0
ORDER BY c.name, d.name;

-- PASO 5: Ver departamentos sin empleados (pueden aparecer en selector incorrectamente)
SELECT 
    d.name AS departamento,
    d.id AS department_id,
    COALESCE(COUNT(e.id), 0) AS total_empleados_todas_companias
FROM departments d
LEFT JOIN employees e ON e.department_id = d.id AND e.status = 'active'
GROUP BY d.id, d.name
ORDER BY d.name;

-- PASO 6: Verificar que cada compañía solo ve sus departamentos
-- Ejecuta esto reemplazando 'TU-COMPANY-ID' con el ID de tu compañía
/*
SELECT DISTINCT
    d.id,
    d.name AS departamento
FROM departments d
INNER JOIN employees e ON e.department_id = d.id
WHERE e.company_id = 'TU-COMPANY-ID'
    AND e.status = 'active'
ORDER BY d.name;
*/

-- PASO 7: Contar empleados activos por compañía (para verificar en reportes)
SELECT 
    c.name AS empresa,
    COUNT(DISTINCT e.id) FILTER (WHERE e.status = 'active') AS empleados_activos,
    COUNT(DISTINCT e.id) FILTER (WHERE e.status = 'inactive') AS empleados_inactivos,
    COUNT(DISTINCT e.id) AS total_empleados
FROM companies c
LEFT JOIN employees e ON e.company_id = c.id
GROUP BY c.id, c.name
ORDER BY c.name;

-- PASO 8: Ver asistencias por compañía (últimos 7 días)
SELECT 
    c.name AS empresa,
    COUNT(DISTINCT a.employee_id) AS empleados_con_asistencia,
    COUNT(a.id) AS total_registros_asistencia
FROM companies c
LEFT JOIN employees e ON e.company_id = c.id AND e.status = 'active'
LEFT JOIN attendances a ON a.employee_id = e.id 
    AND a.timestamp >= NOW() - INTERVAL '7 days'
GROUP BY c.id, c.name
ORDER BY c.name;

-- =====================================================
-- RESULTADOS ESPERADOS
-- =====================================================

/*
PASO 2: Debe mostrar cada compañía con SU cantidad de empleados
- Compañía A: 2 empleados
- Compañía B: 2 empleados
(NO debe mezclar)

PASO 3: Debe mostrar departamentos solo de empleados de cada compañía
- Compañía A - Ventas: 1 empleado
- Compañía A - Marketing: 1 empleado
- Compañía B - IT: 2 empleados
(NO debe mostrar Ventas para Compañía B si no tiene empleados ahí)

PASO 7: Debe coincidir con lo que se muestra en reportes
- Si muestra "2 empleados activos", debe haber 2 en esta query
*/
