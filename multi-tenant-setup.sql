-- =====================================================
-- PUNTO PYMES - CONFIGURACIÓN MULTI-TENANT (Multi-Empresa)
-- Arquitectura para que SuperAdmin gestione múltiples empresas
-- =====================================================

-- =====================================================
-- 1. CREAR TABLA DE EMPRESAS (Companies)
-- =====================================================

CREATE TABLE IF NOT EXISTS companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  business_name VARCHAR(255) NOT NULL, -- Razón social
  ruc VARCHAR(13) UNIQUE, -- RUC o identificador fiscal
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  address TEXT,
  city VARCHAR(100),
  country VARCHAR(100) DEFAULT 'Ecuador',
  industry VARCHAR(100), -- Industria/rubro
  size VARCHAR(50), -- small, medium, large
  logo_url TEXT,
  website VARCHAR(255),
  subscription_plan VARCHAR(50) DEFAULT 'basic', -- basic, pro, enterprise
  subscription_status VARCHAR(50) DEFAULT 'active', -- active, suspended, cancelled
  subscription_start_date DATE DEFAULT CURRENT_DATE,
  subscription_end_date DATE,
  max_employees INTEGER DEFAULT 50,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  created_by UUID REFERENCES users(id)
);

-- Índices para optimizar búsquedas
CREATE INDEX IF NOT EXISTS idx_companies_is_active ON companies(is_active);
CREATE INDEX IF NOT EXISTS idx_companies_subscription_status ON companies(subscription_status);
CREATE INDEX IF NOT EXISTS idx_companies_ruc ON companies(ruc);

-- =====================================================
-- 2. AGREGAR COMPANY_ID A TABLAS EXISTENTES
-- =====================================================

-- Agregar company_id a users
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES companies(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_users_company_id ON users(company_id);

-- Agregar company_id a employees
ALTER TABLE employees ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES companies(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_employees_company_id ON employees(company_id);

-- Agregar company_id a departments
ALTER TABLE departments ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES companies(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_departments_company_id ON departments(company_id);

-- Agregar company_id a attendances
ALTER TABLE attendances ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES companies(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_attendances_company_id ON attendances(company_id);

-- Agregar company_id a requests
ALTER TABLE requests ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES companies(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_requests_company_id ON requests(company_id);

-- Agregar company_id a request_types
ALTER TABLE request_types ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES companies(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_request_types_company_id ON request_types(company_id);

-- =====================================================
-- 3. ACTUALIZAR ROL SUPERADMIN
-- =====================================================

-- Agregar nuevas columnas a roles si no existen
ALTER TABLE roles ADD COLUMN IF NOT EXISTS can_manage_companies BOOLEAN DEFAULT false;
ALTER TABLE roles ADD COLUMN IF NOT EXISTS is_system_admin BOOLEAN DEFAULT false;

-- Actualizar el rol SuperAdmin existente para que tenga permisos especiales
UPDATE roles 
SET 
  description = 'Administrador del sistema - Gestiona múltiples empresas',
  can_manage_companies = true,
  is_system_admin = true
WHERE name = 'SuperAdmin';

-- =====================================================
-- 4. CREAR USUARIO SUPERADMIN DE PRUEBA
-- =====================================================

-- Insertar usuario SuperAdmin (sin empresa asignada)
INSERT INTO users (id, username, email, password_hash, is_active, two_factor_enabled, company_id) VALUES
  ('00000000-0000-0000-0000-000000000001', 'superadmin', 'superadmin@puntopymes.com', 'password', true, false, NULL)
ON CONFLICT (id) DO NOTHING;

-- Asignar rol SuperAdmin
INSERT INTO user_roles (user_id, role_id) VALUES
  ('00000000-0000-0000-0000-000000000001', '550e8400-e29b-41d4-a716-446655440100')
ON CONFLICT (user_id, role_id) DO NOTHING;

-- =====================================================
-- 5. CREAR EMPRESA DE EJEMPLO
-- =====================================================

INSERT INTO companies (
  id,
  name,
  business_name,
  ruc,
  email,
  phone,
  address,
  city,
  country,
  industry,
  size,
  subscription_plan,
  subscription_status,
  max_employees,
  is_active,
  created_by
) VALUES (
  '11111111-1111-1111-1111-111111111111',
  'Punto PYMES Demo',
  'Punto PYMES Sociedad Anónima',
  '0992837465001',
  'contacto@puntopymes.com',
  '+593 99 999 9999',
  'Av. Principal 123',
  'Guayaquil',
  'Ecuador',
  'Tecnología',
  'medium',
  'pro',
  'active',
  100,
  true,
  '00000000-0000-0000-0000-000000000001'
)
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- 6. ASIGNAR EMPRESA A USUARIOS EXISTENTES
-- =====================================================

-- Asignar la empresa demo a todos los usuarios existentes (excepto SuperAdmin)
UPDATE users 
SET company_id = '11111111-1111-1111-1111-111111111111'
WHERE id != '00000000-0000-0000-0000-000000000001' 
  AND company_id IS NULL;

-- Asignar empresa a empleados existentes
UPDATE employees 
SET company_id = '11111111-1111-1111-1111-111111111111'
WHERE company_id IS NULL;

-- Asignar empresa a departamentos existentes
UPDATE departments 
SET company_id = '11111111-1111-1111-1111-111111111111'
WHERE company_id IS NULL;

-- Asignar empresa a asistencias existentes
UPDATE attendances 
SET company_id = '11111111-1111-1111-1111-111111111111'
WHERE company_id IS NULL;

-- Asignar empresa a solicitudes existentes
UPDATE requests 
SET company_id = '11111111-1111-1111-1111-111111111111'
WHERE company_id IS NULL;

-- =====================================================
-- 7. CREAR VISTAS PARA FACILITAR CONSULTAS
-- =====================================================

-- Vista para obtener información completa de empresas con estadísticas
CREATE OR REPLACE VIEW companies_with_stats AS
SELECT 
  c.*,
  COUNT(DISTINCT e.id) as total_employees,
  COUNT(DISTINCT u.id) as total_users,
  COUNT(DISTINCT d.id) as total_departments
FROM companies c
LEFT JOIN employees e ON e.company_id = c.id AND e.status = 'active'
LEFT JOIN users u ON u.company_id = c.id AND u.is_active = true
LEFT JOIN departments d ON d.company_id = c.id
GROUP BY c.id;

-- =====================================================
-- 8. FUNCIONES AUXILIARES
-- =====================================================

-- Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger para companies
DROP TRIGGER IF EXISTS update_companies_updated_at ON companies;
CREATE TRIGGER update_companies_updated_at 
  BEFORE UPDATE ON companies 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- NOTAS IMPORTANTES
-- =====================================================
-- 1. El SuperAdmin (superadmin@puntopymes.com / password) puede gestionar empresas
-- 2. Cada empresa tiene sus propios usuarios, empleados y datos aislados
-- 3. Los usuarios normales solo ven datos de su empresa (company_id)
-- 4. Para implementar RLS (Row Level Security) en Supabase, ejecutar políticas adicionales
-- 5. Credenciales de prueba:
--    SuperAdmin: superadmin@puntopymes.com / password
--    Admin Empresa Demo: admin@punto.com / password

-- =====================================================
-- 9. POLÍTICAS DE SEGURIDAD (RLS) - OPCIONAL PERO RECOMENDADO
-- =====================================================

-- Habilitar RLS en companies
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;

-- Política: SuperAdmin puede ver todas las empresas
CREATE POLICY "SuperAdmin can view all companies" ON companies
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users u
      JOIN user_roles ur ON u.id = ur.user_id
      JOIN roles r ON ur.role_id = r.id
      WHERE u.id = auth.uid()
        AND r.is_system_admin = true
    )
  );

-- Política: SuperAdmin puede insertar empresas
CREATE POLICY "SuperAdmin can insert companies" ON companies
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u
      JOIN user_roles ur ON u.id = ur.user_id
      JOIN roles r ON ur.role_id = r.id
      WHERE u.id = auth.uid()
        AND r.is_system_admin = true
    )
  );

-- Política: SuperAdmin puede actualizar empresas
CREATE POLICY "SuperAdmin can update companies" ON companies
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM users u
      JOIN user_roles ur ON u.id = ur.user_id
      JOIN roles r ON ur.role_id = r.id
      WHERE u.id = auth.uid()
        AND r.is_system_admin = true
    )
  );

-- Política: Usuarios ven solo datos de su empresa
CREATE POLICY "Users can view their company" ON companies
  FOR SELECT
  USING (
    id = (SELECT company_id FROM users WHERE id = auth.uid())
  );

-- =====================================================
-- FIN DEL SCRIPT
-- =====================================================

