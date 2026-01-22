-- =====================================================
-- CREAR TABLA DE TAREAS CON SOPORTE MULTI-TENANT
-- =====================================================

-- Crear tabla de tareas
CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  assigned_to_employee_id UUID REFERENCES employees(id) ON DELETE SET NULL,
  assignee_name TEXT, -- Nombre del empleado asignado (desnormalizado para facilitar consultas)
  status TEXT NOT NULL DEFAULT 'Pendiente' CHECK (status IN ('Pendiente', 'Iniciada', 'En Progreso', 'Completada', 'Cancelada')),
  priority TEXT DEFAULT 'Media' CHECK (priority IN ('Alta', 'Media', 'Baja')),
  due_date DATE,
  estimated_hours DECIMAL(5,2),
  actual_hours DECIMAL(5,2),
  created_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- Índices para mejorar rendimiento
CREATE INDEX IF NOT EXISTS idx_tasks_company_id ON tasks(company_id);
CREATE INDEX IF NOT EXISTS idx_tasks_assigned_to ON tasks(assigned_to_employee_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);

-- Trigger para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_tasks_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  
  -- Si el estado cambia a 'Completada', actualizar completed_at
  IF NEW.status = 'Completada' AND OLD.status != 'Completada' THEN
    NEW.completed_at = NOW();
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW
  EXECUTE FUNCTION update_tasks_updated_at();

-- =====================================================
-- CONFIGURAR ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Habilitar RLS en la tabla tasks
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Política para SuperAdmin: puede ver y gestionar tareas de todas las empresas
CREATE POLICY tasks_superadmin_all ON tasks
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles ur
      JOIN roles r ON ur.role_id = r.id
      WHERE ur.user_id = auth.uid()
      AND r.name = 'SuperAdmin'
    )
  );

-- Política para usuarios normales: solo pueden ver/gestionar tareas de su empresa
CREATE POLICY tasks_company_isolation ON tasks
  FOR ALL
  TO authenticated
  USING (
    company_id IN (
      SELECT e.company_id
      FROM employees e
      WHERE e.user_id = auth.uid()
    )
  );

-- Política para INSERT: asegurar que company_id coincida con la empresa del usuario
CREATE POLICY tasks_insert_company_check ON tasks
  FOR INSERT
  TO authenticated
  WITH CHECK (
    -- SuperAdmin puede insertar en cualquier empresa
    EXISTS (
      SELECT 1 FROM user_roles ur
      JOIN roles r ON ur.role_id = r.id
      WHERE ur.user_id = auth.uid()
      AND r.name = 'SuperAdmin'
    )
    OR
    -- Usuarios normales solo pueden insertar en su empresa
    company_id IN (
      SELECT e.company_id
      FROM employees e
      WHERE e.user_id = auth.uid()
    )
  );

-- =====================================================
-- COMENTARIOS
-- =====================================================

COMMENT ON TABLE tasks IS 'Tareas asignadas a empleados por empresa';
COMMENT ON COLUMN tasks.company_id IS 'ID de la empresa a la que pertenece la tarea (multi-tenant)';
COMMENT ON COLUMN tasks.assigned_to_employee_id IS 'ID del empleado asignado a la tarea';
COMMENT ON COLUMN tasks.assignee_name IS 'Nombre del empleado asignado (desnormalizado)';
COMMENT ON COLUMN tasks.status IS 'Estado de la tarea: Pendiente, Iniciada, En Progreso, Completada, Cancelada';
COMMENT ON COLUMN tasks.priority IS 'Prioridad de la tarea: Alta, Media, Baja';
COMMENT ON COLUMN tasks.estimated_hours IS 'Horas estimadas para completar la tarea';
COMMENT ON COLUMN tasks.actual_hours IS 'Horas reales empleadas en la tarea';

-- =====================================================
-- MENSAJE DE CONFIRMACIÓN
-- =====================================================

DO $$ 
BEGIN
  RAISE NOTICE '✅ Tabla tasks creada exitosamente con soporte multi-tenant y RLS';
END $$;

