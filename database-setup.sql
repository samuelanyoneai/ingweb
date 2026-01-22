-- =====================================================
-- PUNTO PYMES - CONFIGURACIÓN INICIAL DE BASE DE DATOS
-- Script Corregido con Tipos de Datos Reales
-- =====================================================

-- =====================================================
-- 1. CREAR ROLES
-- =====================================================

INSERT INTO roles (id, name, description) VALUES
  ('550e8400-e29b-41d4-a716-446655440100', 'SuperAdmin', 'Administrador del sistema con acceso completo'),
  ('550e8400-e29b-41d4-a716-446655440101', 'AdminRRHH', 'Administrador de Recursos Humanos'),
  ('550e8400-e29b-41d4-a716-446655440102', 'Manager', 'Gerente de área con permisos de aprobación'),
  ('550e8400-e29b-41d4-a716-446655440103', 'Empleado', 'Empleado estándar'),
  ('550e8400-e29b-41d4-a716-446655440104', 'Auditor', 'Auditor con permisos de solo lectura')
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- 2. CREAR USUARIOS
-- =====================================================

INSERT INTO users (id, username, email, password_hash, is_active, two_factor_enabled) VALUES
  ('550e8400-e29b-41d4-a716-446655440000', 'admin', 'admin@punto.com', 'password', true, false),
  ('550e8400-e29b-41d4-a716-446655440001', 'rrhh', 'rrhh@punto.com', 'password', true, false),
  ('550e8400-e29b-41d4-a716-446655440002', 'manager', 'manager@punto.com', 'password', true, false),
  ('550e8400-e29b-41d4-a716-446655440003', 'juan.salinas', 'juan@punto.com', 'password', true, false),
  ('550e8400-e29b-41d4-a716-446655440004', 'samuel.reyes', 'samuel@punto.com', 'password', true, false),
  ('550e8400-e29b-41d4-a716-446655440005', 'camilo.velepucha', 'camilo@punto.com', 'password', true, false)
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- 3. ASIGNAR ROLES A USUARIOS
-- =====================================================

INSERT INTO user_roles (user_id, role_id) VALUES
  ('550e8400-e29b-41d4-a716-446655440000', '550e8400-e29b-41d4-a716-446655440100'),
  ('550e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440101'),
  ('550e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440102'),
  ('550e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440103'),
  ('550e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440103'),
  ('550e8400-e29b-41d4-a716-446655440005', '550e8400-e29b-41d4-a716-446655440103')
ON CONFLICT (user_id, role_id) DO NOTHING;

-- =====================================================
-- 4. CREAR DEPARTAMENTO DE EJEMPLO
-- =====================================================

INSERT INTO departments (id, name, description) VALUES
  ('550e8400-e29b-41d4-a716-446655440200', 'Tecnología', 'Departamento de Tecnología e Innovación')
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- 5. CREAR EMPLEADOS
-- =====================================================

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
  salary
) VALUES
  (
    '550e8400-e29b-41d4-a716-446655440300', 
    '550e8400-e29b-41d4-a716-446655440000', 
    'EMP-001',
    'Administrador', 
    'General',
    'M',
    'admin@punto.com', 
    '0999999999', 
    '550e8400-e29b-41d4-a716-446655440200', 
    '2020-01-01', 
    'CEO', 
    'active',
    5000.00
  ),
  (
    '550e8400-e29b-41d4-a716-446655440301', 
    '550e8400-e29b-41d4-a716-446655440001', 
    'EMP-002',
    'Director', 
    'RRHH',
    'M',
    'rrhh@punto.com', 
    '0999999998', 
    '550e8400-e29b-41d4-a716-446655440200', 
    '2020-06-01', 
    'Director RRHH', 
    'active',
    4000.00
  ),
  (
    '550e8400-e29b-41d4-a716-446655440302', 
    '550e8400-e29b-41d4-a716-446655440002', 
    'EMP-003',
    'Gerente', 
    'de Área',
    'M',
    'manager@punto.com', 
    '0999999997', 
    '550e8400-e29b-41d4-a716-446655440200', 
    '2021-01-15', 
    'Gerente', 
    'active',
    3500.00
  ),
  (
    '550e8400-e29b-41d4-a716-446655440303', 
    '550e8400-e29b-41d4-a716-446655440003', 
    'EMP-004',
    'Juan Pablo', 
    'Salinas',
    'M',
    'juan@punto.com', 
    '0999999996', 
    '550e8400-e29b-41d4-a716-446655440200', 
    '2022-03-01', 
    'Desarrollador Senior', 
    'active',
    2500.00
  ),
  (
    '550e8400-e29b-41d4-a716-446655440304', 
    '550e8400-e29b-41d4-a716-446655440004', 
    'EMP-005',
    'Samuel', 
    'Reyes',
    'M',
    'samuel@punto.com', 
    '0999999995', 
    '550e8400-e29b-41d4-a716-446655440200', 
    '2022-06-15', 
    'Diseñador UX/UI', 
    'active',
    2200.00
  ),
  (
    '550e8400-e29b-41d4-a716-446655440305', 
    '550e8400-e29b-41d4-a716-446655440005', 
    'EMP-006',
    'Camilo', 
    'Velepucha',
    'M',
    'camilo@punto.com', 
    '0999999994', 
    '550e8400-e29b-41d4-a716-446655440200', 
    '2023-01-10', 
    'Analista de Datos', 
    'active',
    2000.00
  )
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- 6. CREAR TURNOS DE TRABAJO (SHIFTS)
-- =====================================================

-- Turno estándar (8:00 AM - 5:00 PM, 8 horas)
INSERT INTO shifts (id, name, description, start_time, end_time, is_night_shift) VALUES
  ('550e8400-e29b-41d4-a716-446655440600', 'Turno Estándar', 'Horario normal de oficina', '08:00:00', '17:00:00', false)
ON CONFLICT (id) DO NOTHING;

-- Turno para empleadas embarazadas (11:00 AM - 5:00 PM, 6 horas)
INSERT INTO shifts (id, name, description, start_time, end_time, is_night_shift) VALUES
  ('550e8400-e29b-41d4-a716-446655440601', 'Turno Embarazo', 'Horario reducido para empleadas embarazadas', '11:00:00', '17:00:00', false)
ON CONFLICT (id) DO NOTHING;

-- Turno matutino (6:00 AM - 2:00 PM, 8 horas)
INSERT INTO shifts (id, name, description, start_time, end_time, is_night_shift) VALUES
  ('550e8400-e29b-41d4-a716-446655440602', 'Turno Matutino', 'Horario de mañana', '06:00:00', '14:00:00', false)
ON CONFLICT (id) DO NOTHING;

-- Turno vespertino (2:00 PM - 10:00 PM, 8 horas)
INSERT INTO shifts (id, name, description, start_time, end_time, is_night_shift) VALUES
  ('550e8400-e29b-41d4-a716-446655440603', 'Turno Vespertino', 'Horario de tarde', '14:00:00', '22:00:00', false)
ON CONFLICT (id) DO NOTHING;

-- Turno nocturno (10:00 PM - 6:00 AM, 8 horas)
INSERT INTO shifts (id, name, description, start_time, end_time, is_night_shift) VALUES
  ('550e8400-e29b-41d4-a716-446655440604', 'Turno Nocturno', 'Horario de noche', '22:00:00', '06:00:00', true)
ON CONFLICT (id) DO NOTHING;

-- Turno medio tiempo (9:00 AM - 1:00 PM, 4 horas)
INSERT INTO shifts (id, name, description, start_time, end_time, is_night_shift) VALUES
  ('550e8400-e29b-41d4-a716-446655440605', 'Medio Tiempo', 'Horario de medio tiempo', '09:00:00', '13:00:00', false)
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- 7. ASIGNAR TURNOS A EMPLEADOS
-- =====================================================

-- Admin, RRHH y Manager: Turno estándar
INSERT INTO employee_shifts (employee_id, shift_id, start_date) VALUES
  ('550e8400-e29b-41d4-a716-446655440300', '550e8400-e29b-41d4-a716-446655440600', '2020-01-01'),
  ('550e8400-e29b-41d4-a716-446655440301', '550e8400-e29b-41d4-a716-446655440600', '2020-06-01'),
  ('550e8400-e29b-41d4-a716-446655440302', '550e8400-e29b-41d4-a716-446655440600', '2021-01-15')
ON CONFLICT DO NOTHING;

-- Juan: Turno estándar
INSERT INTO employee_shifts (employee_id, shift_id, start_date) VALUES
  ('550e8400-e29b-41d4-a716-446655440303', '550e8400-e29b-41d4-a716-446655440600', '2022-03-01')
ON CONFLICT DO NOTHING;

-- Samuel: Turno matutino (ejemplo de horario diferente)
INSERT INTO employee_shifts (employee_id, shift_id, start_date) VALUES
  ('550e8400-e29b-41d4-a716-446655440304', '550e8400-e29b-41d4-a716-446655440602', '2022-06-15')
ON CONFLICT DO NOTHING;

-- Camilo: Turno para embarazo (ejemplo de horario reducido)
-- Nota: Este es un ejemplo para mostrar cómo funciona con horarios especiales
INSERT INTO employee_shifts (employee_id, shift_id, start_date) VALUES
  ('550e8400-e29b-41d4-a716-446655440305', '550e8400-e29b-41d4-a716-446655440601', '2023-01-10')
ON CONFLICT DO NOTHING;

-- =====================================================
-- 8. CREAR TIPOS DE SOLICITUDES DE PERMISOS
-- =====================================================

INSERT INTO request_types (id, code, name, description) VALUES
  ('550e8400-e29b-41d4-a716-446655440500', 'VACATION', 'Vacaciones', 'Días de vacaciones anuales'),
  ('550e8400-e29b-41d4-a716-446655440501', 'SICK', 'Enfermedad', 'Permiso por enfermedad o cita médica'),
  ('550e8400-e29b-41d4-a716-446655440502', 'PERSONAL', 'Personal', 'Permiso por motivos personales'),
  ('550e8400-e29b-41d4-a716-446655440503', 'TRAINING', 'Capacitación', 'Permiso por capacitación o curso'),
  ('550e8400-e29b-41d4-a716-446655440504', 'OTHER', 'Otro', 'Otros tipos de permisos')
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- 9. INSERTAR REGISTROS DE ASISTENCIA (Check-in/Check-out)
-- =====================================================

-- Asistencias de Juan (última semana) - CHECK-IN
-- employee_id = ID del empleado, created_by = ID del usuario
INSERT INTO attendances (employee_id, type, timestamp, source, note, created_by) VALUES
  ('550e8400-e29b-41d4-a716-446655440303', 'check-in', CURRENT_TIMESTAMP - INTERVAL '7 days' + INTERVAL '8 hours', 'web', NULL, '550e8400-e29b-41d4-a716-446655440003'),
  ('550e8400-e29b-41d4-a716-446655440303', 'check-in', CURRENT_TIMESTAMP - INTERVAL '6 days' + INTERVAL '8 hours 15 minutes', 'web', 'Tráfico en la mañana', '550e8400-e29b-41d4-a716-446655440003'),
  ('550e8400-e29b-41d4-a716-446655440303', 'check-in', CURRENT_TIMESTAMP - INTERVAL '5 days' + INTERVAL '8 hours', 'web', NULL, '550e8400-e29b-41d4-a716-446655440003'),
  ('550e8400-e29b-41d4-a716-446655440303', 'check-in', CURRENT_TIMESTAMP - INTERVAL '4 days' + INTERVAL '8 hours', 'web', 'Trabajo remoto', '550e8400-e29b-41d4-a716-446655440003'),
  ('550e8400-e29b-41d4-a716-446655440303', 'check-in', CURRENT_TIMESTAMP - INTERVAL '3 days' + INTERVAL '8 hours', 'web', NULL, '550e8400-e29b-41d4-a716-446655440003'),
  ('550e8400-e29b-41d4-a716-446655440303', 'check-in', CURRENT_TIMESTAMP - INTERVAL '1 days' + INTERVAL '8 hours', 'web', NULL, '550e8400-e29b-41d4-a716-446655440003')
ON CONFLICT DO NOTHING;

-- Asistencias de Juan - CHECK-OUT
INSERT INTO attendances (employee_id, type, timestamp, source, note, created_by) VALUES
  ('550e8400-e29b-41d4-a716-446655440303', 'check-out', CURRENT_TIMESTAMP - INTERVAL '7 days' + INTERVAL '17 hours', 'web', NULL, '550e8400-e29b-41d4-a716-446655440003'),
  ('550e8400-e29b-41d4-a716-446655440303', 'check-out', CURRENT_TIMESTAMP - INTERVAL '6 days' + INTERVAL '17 hours 5 minutes', 'web', NULL, '550e8400-e29b-41d4-a716-446655440003'),
  ('550e8400-e29b-41d4-a716-446655440303', 'check-out', CURRENT_TIMESTAMP - INTERVAL '5 days' + INTERVAL '17 hours', 'web', NULL, '550e8400-e29b-41d4-a716-446655440003'),
  ('550e8400-e29b-41d4-a716-446655440303', 'check-out', CURRENT_TIMESTAMP - INTERVAL '4 days' + INTERVAL '17 hours', 'web', NULL, '550e8400-e29b-41d4-a716-446655440003'),
  ('550e8400-e29b-41d4-a716-446655440303', 'check-out', CURRENT_TIMESTAMP - INTERVAL '3 days' + INTERVAL '17 hours', 'web', NULL, '550e8400-e29b-41d4-a716-446655440003'),
  ('550e8400-e29b-41d4-a716-446655440303', 'check-out', CURRENT_TIMESTAMP - INTERVAL '1 days' + INTERVAL '17 hours', 'web', NULL, '550e8400-e29b-41d4-a716-446655440003')
ON CONFLICT DO NOTHING;

-- Asistencias de Samuel - CHECK-IN
INSERT INTO attendances (employee_id, type, timestamp, source, note, created_by) VALUES
  ('550e8400-e29b-41d4-a716-446655440304', 'check-in', CURRENT_TIMESTAMP - INTERVAL '7 days' + INTERVAL '8 hours', 'web', NULL, '550e8400-e29b-41d4-a716-446655440004'),
  ('550e8400-e29b-41d4-a716-446655440304', 'check-in', CURRENT_TIMESTAMP - INTERVAL '6 days' + INTERVAL '8 hours', 'web', NULL, '550e8400-e29b-41d4-a716-446655440004'),
  ('550e8400-e29b-41d4-a716-446655440304', 'check-in', CURRENT_TIMESTAMP - INTERVAL '5 days' + INTERVAL '8 hours', 'web', 'Medio día', '550e8400-e29b-41d4-a716-446655440004'),
  ('550e8400-e29b-41d4-a716-446655440304', 'check-in', CURRENT_TIMESTAMP - INTERVAL '4 days' + INTERVAL '8 hours', 'web', 'Home office', '550e8400-e29b-41d4-a716-446655440004'),
  ('550e8400-e29b-41d4-a716-446655440304', 'check-in', CURRENT_TIMESTAMP - INTERVAL '3 days' + INTERVAL '8 hours', 'web', NULL, '550e8400-e29b-41d4-a716-446655440004'),
  ('550e8400-e29b-41d4-a716-446655440304', 'check-in', CURRENT_TIMESTAMP - INTERVAL '2 days' + INTERVAL '8 hours', 'web', NULL, '550e8400-e29b-41d4-a716-446655440004'),
  ('550e8400-e29b-41d4-a716-446655440304', 'check-in', CURRENT_TIMESTAMP - INTERVAL '1 days' + INTERVAL '8 hours 30 minutes', 'web', 'Cita médica', '550e8400-e29b-41d4-a716-446655440004')
ON CONFLICT DO NOTHING;

-- Asistencias de Samuel - CHECK-OUT
INSERT INTO attendances (employee_id, type, timestamp, source, note, created_by) VALUES
  ('550e8400-e29b-41d4-a716-446655440304', 'check-out', CURRENT_TIMESTAMP - INTERVAL '7 days' + INTERVAL '17 hours', 'web', NULL, '550e8400-e29b-41d4-a716-446655440004'),
  ('550e8400-e29b-41d4-a716-446655440304', 'check-out', CURRENT_TIMESTAMP - INTERVAL '6 days' + INTERVAL '17 hours', 'web', NULL, '550e8400-e29b-41d4-a716-446655440004'),
  ('550e8400-e29b-41d4-a716-446655440304', 'check-out', CURRENT_TIMESTAMP - INTERVAL '5 days' + INTERVAL '13 hours', 'web', NULL, '550e8400-e29b-41d4-a716-446655440004'),
  ('550e8400-e29b-41d4-a716-446655440304', 'check-out', CURRENT_TIMESTAMP - INTERVAL '4 days' + INTERVAL '17 hours', 'web', NULL, '550e8400-e29b-41d4-a716-446655440004'),
  ('550e8400-e29b-41d4-a716-446655440304', 'check-out', CURRENT_TIMESTAMP - INTERVAL '3 days' + INTERVAL '17 hours', 'web', NULL, '550e8400-e29b-41d4-a716-446655440004'),
  ('550e8400-e29b-41d4-a716-446655440304', 'check-out', CURRENT_TIMESTAMP - INTERVAL '2 days' + INTERVAL '17 hours', 'web', NULL, '550e8400-e29b-41d4-a716-446655440004'),
  ('550e8400-e29b-41d4-a716-446655440304', 'check-out', CURRENT_TIMESTAMP - INTERVAL '1 days' + INTERVAL '17 hours 15 minutes', 'web', NULL, '550e8400-e29b-41d4-a716-446655440004')
ON CONFLICT DO NOTHING;

-- Asistencias de Camilo - CHECK-IN y CHECK-OUT
INSERT INTO attendances (employee_id, type, timestamp, source, note, created_by) VALUES
  ('550e8400-e29b-41d4-a716-446655440305', 'check-in', CURRENT_TIMESTAMP - INTERVAL '7 days' + INTERVAL '8 hours', 'web', NULL, '550e8400-e29b-41d4-a716-446655440005'),
  ('550e8400-e29b-41d4-a716-446655440305', 'check-out', CURRENT_TIMESTAMP - INTERVAL '7 days' + INTERVAL '17 hours', 'web', NULL, '550e8400-e29b-41d4-a716-446655440005'),
  ('550e8400-e29b-41d4-a716-446655440305', 'check-in', CURRENT_TIMESTAMP - INTERVAL '6 days' + INTERVAL '8 hours', 'web', NULL, '550e8400-e29b-41d4-a716-446655440005'),
  ('550e8400-e29b-41d4-a716-446655440305', 'check-out', CURRENT_TIMESTAMP - INTERVAL '6 days' + INTERVAL '17 hours', 'web', NULL, '550e8400-e29b-41d4-a716-446655440005'),
  ('550e8400-e29b-41d4-a716-446655440305', 'check-in', CURRENT_TIMESTAMP - INTERVAL '5 days' + INTERVAL '8 hours', 'web', NULL, '550e8400-e29b-41d4-a716-446655440005'),
  ('550e8400-e29b-41d4-a716-446655440305', 'check-out', CURRENT_TIMESTAMP - INTERVAL '5 days' + INTERVAL '17 hours', 'web', NULL, '550e8400-e29b-41d4-a716-446655440005')
ON CONFLICT DO NOTHING;

-- =====================================================
-- 10. INSERTAR SOLICITUDES DE PERMISOS
-- =====================================================

-- Solicitud PENDIENTE de Juan - Vacaciones
INSERT INTO requests (
  id,
  employee_id, 
  request_type_id, 
  start_date, 
  end_date, 
  days,
  reason, 
  status,
  submitted_at
) VALUES (
  '550e8400-e29b-41d4-a716-446655440400',
  '550e8400-e29b-41d4-a716-446655440303', 
  '550e8400-e29b-41d4-a716-446655440500', 
  CURRENT_DATE + INTERVAL '15 days', 
  CURRENT_DATE + INTERVAL '29 days',
  15,
  'Vacaciones anuales planificadas con la familia', 
  'pending',
  CURRENT_TIMESTAMP
)
ON CONFLICT (id) DO NOTHING;

-- Solicitud APROBADA de Samuel - Enfermedad
-- resolved_by debe ser el ID del usuario (manager), no del empleado
INSERT INTO requests (
  id,
  employee_id, 
  request_type_id, 
  start_date, 
  end_date,
  days,
  reason, 
  status,
  submitted_at,
  resolved_at,
  resolved_by
) VALUES (
  '550e8400-e29b-41d4-a716-446655440401',
  '550e8400-e29b-41d4-a716-446655440304', 
  '550e8400-e29b-41d4-a716-446655440501', 
  CURRENT_DATE - INTERVAL '10 days', 
  CURRENT_DATE - INTERVAL '8 days',
  3,
  'Gripe fuerte con reposo médico', 
  'approved',
  CURRENT_TIMESTAMP - INTERVAL '11 days',
  CURRENT_TIMESTAMP - INTERVAL '10 days',
  '550e8400-e29b-41d4-a716-446655440002'
)
ON CONFLICT (id) DO NOTHING;

-- Solicitud RECHAZADA de Camilo - Personal
INSERT INTO requests (
  id,
  employee_id, 
  request_type_id, 
  start_date, 
  end_date,
  days,
  reason, 
  status,
  submitted_at,
  resolved_at,
  resolved_by
) VALUES (
  '550e8400-e29b-41d4-a716-446655440402',
  '550e8400-e29b-41d4-a716-446655440305', 
  '550e8400-e29b-41d4-a716-446655440502', 
  CURRENT_DATE - INTERVAL '5 days', 
  CURRENT_DATE - INTERVAL '5 days',
  1,
  'Trámites bancarios personales', 
  'rejected',
  CURRENT_TIMESTAMP - INTERVAL '6 days',
  CURRENT_TIMESTAMP - INTERVAL '5 days',
  '550e8400-e29b-41d4-a716-446655440002'
)
ON CONFLICT (id) DO NOTHING;

-- Solicitud PENDIENTE de Camilo - Capacitación
INSERT INTO requests (
  id,
  employee_id, 
  request_type_id, 
  start_date, 
  end_date,
  days,
  reason, 
  status,
  submitted_at
) VALUES (
  '550e8400-e29b-41d4-a716-446655440403',
  '550e8400-e29b-41d4-a716-446655440305', 
  '550e8400-e29b-41d4-a716-446655440503', 
  CURRENT_DATE + INTERVAL '20 days', 
  CURRENT_DATE + INTERVAL '22 days',
  3,
  'Curso de certificación profesional en análisis de datos', 
  'pending',
  CURRENT_TIMESTAMP
)
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- NOTAS IMPORTANTES
-- =====================================================
-- 1. Las contraseñas son 'password' sin hashear para testing
-- 2. Los timestamps usan CURRENT_TIMESTAMP con intervalos
-- 3. Estructura de asistencia: dos registros por día (check-in + check-out)
-- 4. Status de requests: 'pending', 'approved', 'rejected'
-- 5. Usar estos usuarios para login:
--    - admin@punto.com / password (SuperAdmin)
--    - manager@punto.com / password (Manager)
--    - juan@punto.com / password (Empleado)

