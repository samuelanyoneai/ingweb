-- =====================================================
-- DESACTIVAR ROW LEVEL SECURITY (RLS) PARA DESARROLLO
-- =====================================================
-- Esto permite que la aplicación acceda a las tablas
-- sin restricciones de seguridad

-- IMPORTANTE: En producción deberías crear políticas
-- de RLS apropiadas en lugar de desactivarlo

-- Desactivar RLS en todas las tablas necesarias
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE employees DISABLE ROW LEVEL SECURITY;
ALTER TABLE roles DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles DISABLE ROW LEVEL SECURITY;
ALTER TABLE departments DISABLE ROW LEVEL SECURITY;
ALTER TABLE attendances DISABLE ROW LEVEL SECURITY;
ALTER TABLE requests DISABLE ROW LEVEL SECURITY;
ALTER TABLE request_types DISABLE ROW LEVEL SECURITY;

-- Verificar que se desactivó
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('users', 'employees', 'roles', 'user_roles', 'departments', 'attendances', 'requests', 'request_types');

