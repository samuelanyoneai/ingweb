-- =====================================================
-- CREAR USUARIO ADMIN PARA UNIVERSIDAD TÉCNICA PARTICULAR DE LOJA
-- =====================================================

-- Paso 1: Obtener el ID de la empresa
DO $$ 
DECLARE 
  company_uuid UUID;
  user_uuid UUID;
BEGIN
  -- Buscar la empresa por email
  SELECT id INTO company_uuid 
  FROM companies 
  WHERE email = 'bsreyes1@utpl.edu.ec';

  IF company_uuid IS NULL THEN
    RAISE EXCEPTION 'Empresa no encontrada con email bsreyes1@utpl.edu.ec';
  END IF;

  -- Crear el usuario
  INSERT INTO users (id, username, email, password_hash, is_active, two_factor_enabled, company_id)
  VALUES (
    gen_random_uuid(),
    'admin.utpl',
    'bsreyes1@utpl.edu.ec',
    'password123',  -- CAMBIAR DESPUÉS DEL PRIMER LOGIN
    true,
    false,
    company_uuid
  )
  RETURNING id INTO user_uuid;

  RAISE NOTICE 'Usuario creado con ID: %', user_uuid;

  -- Asignar rol de AdminRRHH
  INSERT INTO user_roles (user_id, role_id)
  VALUES (
    user_uuid,
    (SELECT id FROM roles WHERE name = 'AdminRRHH')
  );

  RAISE NOTICE 'Rol AdminRRHH asignado';

  -- Crear departamento inicial (opcional pero recomendado)
  INSERT INTO departments (id, name, description, company_id)
  VALUES (
    gen_random_uuid(),
    'Administración',
    'Departamento Administrativo',
    company_uuid
  );

  RAISE NOTICE 'Departamento de Administración creado';

  -- Crear registro de empleado
  INSERT INTO employees (
    id,
    user_id,
    employee_code,
    first_name,
    last_name,
    gender,
    email_personal,
    phone,
    department_id,
    hire_date,
    job_title,
    status,
    salary,
    company_id
  )
  VALUES (
    gen_random_uuid(),
    user_uuid,
    'UTPL-001',
    'Bryan',
    'Reyes',
    'M',
    'bsreyes1@utpl.edu.ec',
    '0993894102',
    (SELECT id FROM departments WHERE company_id = company_uuid LIMIT 1),
    CURRENT_DATE,
    'Administrador del Sistema',
    'active',
    0.00,
    company_uuid
  );

  RAISE NOTICE 'Empleado creado exitosamente';
  RAISE NOTICE '====================================';
  RAISE NOTICE 'CREDENCIALES DE ACCESO:';
  RAISE NOTICE 'Email: bsreyes1@utpl.edu.ec';
  RAISE NOTICE 'Password: password123';
  RAISE NOTICE 'IMPORTANTE: Cambiar la contraseña después del primer login';
  RAISE NOTICE '====================================';

END $$;

-- Verificar que todo se creó correctamente
SELECT 
  u.email as "Email Usuario",
  r.name as "Rol",
  e.first_name || ' ' || e.last_name as "Nombre Completo",
  e.employee_code as "Código Empleado",
  c.name as "Empresa"
FROM users u
  JOIN user_roles ur ON u.id = ur.user_id
  JOIN roles r ON ur.role_id = r.id
  JOIN employees e ON u.id = e.user_id
  JOIN companies c ON u.company_id = c.id
WHERE u.email = 'bsreyes1@utpl.edu.ec';

