-- =====================================================
-- VERIFICAR ROLES DE USUARIOS
-- Para probar el filtrado del módulo "Personal"
-- =====================================================

-- 1. Ver todos los usuarios con sus roles
SELECT 
    u.id,
    u.username,
    u.email,
    r.name as rol,
    CASE 
        WHEN r.name IN ('SuperAdmin', 'AdminRRHH', 'Manager') THEN 'Puede ver Personal ✓'
        ELSE 'NO puede ver Personal ✗'
    END as acceso_personal,
    u.is_active
FROM users u
LEFT JOIN user_roles ur ON u.id = ur.user_id
LEFT JOIN roles r ON ur.role_id = r.id
WHERE u.is_active = true
ORDER BY r.name, u.username;

-- 2. Contar usuarios por rol
SELECT 
    r.name as rol,
    COUNT(ur.user_id) as cantidad_usuarios
FROM roles r
LEFT JOIN user_roles ur ON r.id = ur.role_id
GROUP BY r.name
ORDER BY cantidad_usuarios DESC;

-- 3. Verificar si hay empleados sin rol asignado
SELECT 
    u.id,
    u.username,
    u.email,
    'SIN ROL ASIGNADO' as estado
FROM users u
LEFT JOIN user_roles ur ON u.id = ur.user_id
WHERE ur.role_id IS NULL
AND u.is_active = true;

-- 4. Ver empleados con rol "Empleado" (no deberían ver Personal)
SELECT 
    u.id,
    u.username,
    u.email,
    e.first_name || ' ' || e.last_name as nombre_completo,
    e.job_title,
    c.name as empresa
FROM users u
JOIN user_roles ur ON u.id = ur.user_id
JOIN roles r ON ur.role_id = r.id
LEFT JOIN employees e ON u.id = e.user_id
LEFT JOIN companies c ON e.company_id = c.id
WHERE r.name = 'Empleado'
AND u.is_active = true;

-- 5. Ver administradores (deberían ver Personal)
SELECT 
    u.id,
    u.username,
    u.email,
    r.name as rol,
    e.first_name || ' ' || e.last_name as nombre_completo,
    e.job_title,
    c.name as empresa
FROM users u
JOIN user_roles ur ON u.id = ur.user_id
JOIN roles r ON ur.role_id = r.id
LEFT JOIN employees e ON u.id = e.user_id
LEFT JOIN companies c ON e.company_id = c.id
WHERE r.name IN ('SuperAdmin', 'AdminRRHH', 'Manager')
AND u.is_active = true;

-- =====================================================
-- CAMBIAR ROL DE UN USUARIO (Para testing)
-- =====================================================

-- Ejemplo: Cambiar un usuario a rol "Empleado" para probar
-- (Descomenta y reemplaza los UUIDs)

-- UPDATE user_roles 
-- SET role_id = (SELECT id FROM roles WHERE name = 'Empleado')
-- WHERE user_id = 'TU_USER_ID_AQUI';

-- Ejemplo: Cambiar un usuario a rol "AdminRRHH" para probar
-- (Descomenta y reemplaza los UUIDs)

-- UPDATE user_roles 
-- SET role_id = (SELECT id FROM roles WHERE name = 'AdminRRHH')
-- WHERE user_id = 'TU_USER_ID_AQUI';

-- =====================================================
-- ASIGNAR ROL A USUARIO SIN ROL
-- =====================================================

-- Si encuentras usuarios sin rol, puedes asignarles uno así:
-- (Descomenta y reemplaza los valores)

-- INSERT INTO user_roles (user_id, role_id)
-- VALUES (
--     'TU_USER_ID_AQUI',
--     (SELECT id FROM roles WHERE name = 'Empleado')
-- );
