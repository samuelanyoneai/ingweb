-- =====================================================
-- AGREGAR MÚLTIPLES DEPARTAMENTOS
-- =====================================================

-- Insertar varios departamentos comunes en empresas
INSERT INTO departments (id, name, description) VALUES
  ('550e8400-e29b-41d4-a716-446655440201', 'Recursos Humanos', 'Gestión del talento humano y bienestar del personal'),
  ('550e8400-e29b-41d4-a716-446655440202', 'Ventas', 'Área comercial y relaciones con clientes'),
  ('550e8400-e29b-41d4-a716-446655440203', 'Marketing', 'Promoción y estrategias de mercado'),
  ('550e8400-e29b-41d4-a716-446655440204', 'Finanzas', 'Gestión financiera y contabilidad'),
  ('550e8400-e29b-41d4-a716-446655440205', 'Operaciones', 'Operaciones y logística'),
  ('550e8400-e29b-41d4-a716-446655440206', 'Atención al Cliente', 'Soporte y servicio al cliente'),
  ('550e8400-e29b-41d4-a716-446655440207', 'Legal', 'Asuntos legales y cumplimiento'),
  ('550e8400-e29b-41d4-a716-446655440208', 'Compras', 'Adquisiciones y proveedores'),
  ('550e8400-e29b-41d4-a716-446655440209', 'Producción', 'Manufactura y producción'),
  ('550e8400-e29b-41d4-a716-446655440210', 'Calidad', 'Control de calidad y mejora continua'),
  ('550e8400-e29b-41d4-a716-446655440211', 'Investigación y Desarrollo', 'Innovación y desarrollo de productos'),
  ('550e8400-e29b-41d4-a716-446655440212', 'Administración', 'Administración general y servicios'),
  ('550e8400-e29b-41d4-a716-446655440213', 'Seguridad', 'Seguridad y salud ocupacional')
ON CONFLICT (id) DO NOTHING;

-- Verificar los departamentos creados
SELECT 
    id,
    name,
    description,
    created_at
FROM departments
ORDER BY name;

-- Contar cuántos departamentos hay ahora
SELECT COUNT(*) as total_departamentos FROM departments;

-- Ver empleados por departamento
SELECT 
    d.name as departamento,
    COUNT(e.id) as cantidad_empleados
FROM departments d
LEFT JOIN employees e ON d.id = e.department_id
GROUP BY d.name
ORDER BY cantidad_empleados DESC, d.name;
