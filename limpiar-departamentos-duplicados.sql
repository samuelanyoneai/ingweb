-- =====================================================
-- LIMPIAR DEPARTAMENTOS DUPLICADOS
-- =====================================================

-- PASO 1: Ver los duplicados actuales
SELECT 
    name,
    COUNT(*) as cantidad,
    STRING_AGG(id::text, ', ') as ids
FROM departments
GROUP BY name
HAVING COUNT(*) > 1
ORDER BY cantidad DESC, name;

-- PASO 2: Eliminar TODOS los departamentos duplicados (excepto el primero de cada uno)
-- Esto mantiene solo UNA entrada de cada departamento

DELETE FROM departments
WHERE id IN (
    SELECT id
    FROM (
        SELECT 
            id,
            ROW_NUMBER() OVER (PARTITION BY name ORDER BY created_at) as rn
        FROM departments
    ) t
    WHERE rn > 1
);

-- PASO 3: Verificar que ya no hay duplicados
SELECT 
    name,
    COUNT(*) as cantidad
FROM departments
GROUP BY name
HAVING COUNT(*) > 1;

-- Si este query no devuelve nada, entonces ya no hay duplicados ✅

-- PASO 4: Ver lista final de departamentos (debe haber exactamente 14)
SELECT 
    id,
    name,
    description,
    created_at
FROM departments
ORDER BY name;

-- PASO 5: Contar total
SELECT COUNT(*) as total_departamentos FROM departments;
-- Debería mostrar: 14
