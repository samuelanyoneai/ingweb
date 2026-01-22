-- =====================================================
-- HABILITAR ROW LEVEL SECURITY (RLS) PARA MULTI-TENANT
-- Este script asegura que cada empresa solo vea sus propios datos
-- =====================================================

-- =====================================================
-- 1. HABILITAR RLS EN TABLAS PRINCIPALES
-- =====================================================

ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendances ENABLE ROW LEVEL SECURITY;
ALTER TABLE requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE request_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 2. ELIMINAR POLÍTICAS EXISTENTES (si las hay)
-- =====================================================

DROP POLICY IF EXISTS "Users see only their company employees" ON employees;
DROP POLICY IF EXISTS "Users insert employees in their company" ON employees;
DROP POLICY IF EXISTS "Users update their company employees" ON employees;
DROP POLICY IF EXISTS "Users delete their company employees" ON employees;

DROP POLICY IF EXISTS "Users see only their company attendances" ON attendances;
DROP POLICY IF EXISTS "Users insert attendances in their company" ON attendances;
DROP POLICY IF EXISTS "Users update their company attendances" ON attendances;

DROP POLICY IF EXISTS "Users see only their company requests" ON requests;
DROP POLICY IF EXISTS "Users insert requests in their company" ON requests;
DROP POLICY IF EXISTS "Users update their company requests" ON requests;

DROP POLICY IF EXISTS "Users see only their company request_types" ON request_types;
DROP POLICY IF EXISTS "Users insert request_types in their company" ON request_types;
DROP POLICY IF EXISTS "Users update their company request_types" ON request_types;

DROP POLICY IF EXISTS "Users see only their company departments" ON departments;
DROP POLICY IF EXISTS "Users insert departments in their company" ON departments;
DROP POLICY IF EXISTS "Users update their company departments" ON departments;

-- =====================================================
-- 3. POLÍTICAS PARA EMPLOYEES
-- =====================================================

-- Ver empleados (solo de su empresa)
CREATE POLICY "Users see only their company employees" ON employees
  FOR SELECT
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

-- Insertar empleados (solo en su empresa)
CREATE POLICY "Users insert employees in their company" ON employees
  FOR INSERT
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

-- Actualizar empleados (solo de su empresa)
CREATE POLICY "Users update their company employees" ON employees
  FOR UPDATE
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

-- Eliminar empleados (solo de su empresa)
CREATE POLICY "Users delete their company employees" ON employees
  FOR DELETE
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

-- =====================================================
-- 4. POLÍTICAS PARA ATTENDANCES
-- =====================================================

CREATE POLICY "Users see only their company attendances" ON attendances
  FOR SELECT
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users insert attendances in their company" ON attendances
  FOR INSERT
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users update their company attendances" ON attendances
  FOR UPDATE
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

-- =====================================================
-- 5. POLÍTICAS PARA REQUESTS
-- =====================================================

CREATE POLICY "Users see only their company requests" ON requests
  FOR SELECT
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users insert requests in their company" ON requests
  FOR INSERT
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users update their company requests" ON requests
  FOR UPDATE
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

-- =====================================================
-- 5. POLÍTICAS PARA REQUEST_TYPES
-- =====================================================

CREATE POLICY "Users see only their company request_types" ON request_types
  FOR SELECT
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users insert request_types in their company" ON request_types
  FOR INSERT
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users update their company request_types" ON request_types
  FOR UPDATE
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

-- =====================================================
-- 6. POLÍTICAS PARA DEPARTMENTS
-- =====================================================

CREATE POLICY "Users see only their company departments" ON departments
  FOR SELECT
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users insert departments in their company" ON departments
  FOR INSERT
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users update their company departments" ON departments
  FOR UPDATE
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

-- =====================================================
-- 7. POLÍTICA ESPECIAL PARA SUPERADMIN
-- =====================================================

-- SuperAdmin puede ver TODAS las empresas (no empleados individuales)
-- Esto ya está manejado en la política de companies en multi-tenant-setup.sql

-- =====================================================
-- 8. VERIFICACIÓN
-- =====================================================

-- Verificar que RLS está habilitado
SELECT 
  tablename,
  rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('employees', 'attendances', 'requests', 'departments');

-- Listar todas las políticas creadas
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- =====================================================
-- NOTAS IMPORTANTES
-- =====================================================

/*
1. RLS (Row Level Security) funciona a nivel de base de datos
2. Incluso si el código frontend NO filtra por company_id,
   la base de datos lo hará automáticamente
3. auth.uid() es el ID del usuario autenticado en Supabase
4. Las políticas se aplican automáticamente a todas las consultas
5. SuperAdmin no tiene company_id, por eso NO verá datos individuales
   (solo ve la tabla companies)
*/

-- =====================================================
-- PRUEBA RÁPIDA
-- =====================================================

/*
-- Después de ejecutar este script, prueba:

-- 1. Inicia sesión como usuario de Empresa A
-- 2. Ejecuta: SELECT * FROM employees;
-- 3. Deberías ver SOLO empleados de Empresa A

-- 4. Inicia sesión como usuario de Empresa B
-- 5. Ejecuta: SELECT * FROM employees;
-- 6. Deberías ver SOLO empleados de Empresa B

-- Si ves empleados de otras empresas, RLS NO está funcionando
*/

