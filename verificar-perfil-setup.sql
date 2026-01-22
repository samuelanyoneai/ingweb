-- =====================================================
-- SCRIPT DE VERIFICACIÓN - SISTEMA DE PERFILES
-- =====================================================

-- 1. Verificar que los campos existen en la tabla employees
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_name = 'employees'
    AND column_name IN ('profile_picture_url', 'bio')
ORDER BY column_name;

-- 2. Verificar empleados sin foto de perfil
SELECT 
    id,
    first_name,
    last_name,
    job_title,
    profile_picture_url,
    CASE 
        WHEN profile_picture_url IS NULL THEN 'Sin foto'
        WHEN profile_picture_url = '' THEN 'Sin foto'
        ELSE 'Con foto'
    END as estado_foto
FROM employees
ORDER BY estado_foto, first_name;

-- 3. Verificar empleados con información completa
SELECT 
    e.id,
    e.first_name || ' ' || e.last_name as nombre_completo,
    e.job_title,
    e.phone,
    CASE WHEN e.bio IS NOT NULL AND e.bio != '' THEN 'Sí' ELSE 'No' END as tiene_bio,
    CASE WHEN e.profile_picture_url IS NOT NULL AND e.profile_picture_url != '' THEN 'Sí' ELSE 'No' END as tiene_foto,
    c.name as empresa,
    d.name as departamento
FROM employees e
LEFT JOIN companies c ON e.company_id = c.id
LEFT JOIN departments d ON e.department_id = d.id
ORDER BY e.first_name;

-- 4. Estadísticas de perfiles
SELECT 
    COUNT(*) as total_empleados,
    SUM(CASE WHEN profile_picture_url IS NOT NULL AND profile_picture_url != '' THEN 1 ELSE 0 END) as con_foto,
    SUM(CASE WHEN bio IS NOT NULL AND bio != '' THEN 1 ELSE 0 END) as con_bio,
    SUM(CASE WHEN phone IS NOT NULL AND phone != '' THEN 1 ELSE 0 END) as con_telefono
FROM employees;

-- 5. Verificar bucket de storage (esto solo funciona si tienes acceso a storage.objects)
-- SELECT 
--     bucket_id,
--     COUNT(*) as total_archivos,
--     pg_size_pretty(SUM(metadata->>'size')::bigint) as tamaño_total
-- FROM storage.objects
-- WHERE bucket_id = 'avatars'
-- GROUP BY bucket_id;
