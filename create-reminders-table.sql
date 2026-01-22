-- =====================================================
-- CREAR TABLA DE RECORDATORIOS PERSONALES
-- =====================================================

-- Tabla para almacenar recordatorios personales de empleados
CREATE TABLE IF NOT EXISTS reminders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    reminder_date DATE NOT NULL,
    reminder_time TIME,
    color VARCHAR(20) DEFAULT '#10b981', -- Verde por defecto
    is_completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT fk_employee
        FOREIGN KEY(employee_id) 
        REFERENCES employees(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_company
        FOREIGN KEY(company_id) 
        REFERENCES companies(id)
        ON DELETE CASCADE
);

-- Índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_reminders_employee 
    ON reminders(employee_id);

CREATE INDEX IF NOT EXISTS idx_reminders_company 
    ON reminders(company_id);

CREATE INDEX IF NOT EXISTS idx_reminders_date 
    ON reminders(reminder_date);

CREATE INDEX IF NOT EXISTS idx_reminders_employee_date 
    ON reminders(employee_id, reminder_date);

-- Comentarios descriptivos
COMMENT ON TABLE reminders IS 'Recordatorios personales de los empleados';
COMMENT ON COLUMN reminders.employee_id IS 'ID del empleado dueño del recordatorio';
COMMENT ON COLUMN reminders.company_id IS 'ID de la empresa (para multi-tenant)';
COMMENT ON COLUMN reminders.title IS 'Título del recordatorio';
COMMENT ON COLUMN reminders.description IS 'Descripción detallada del recordatorio';
COMMENT ON COLUMN reminders.reminder_date IS 'Fecha del recordatorio';
COMMENT ON COLUMN reminders.reminder_time IS 'Hora del recordatorio (opcional)';
COMMENT ON COLUMN reminders.color IS 'Color del recordatorio en el calendario';
COMMENT ON COLUMN reminders.is_completed IS 'Indica si el recordatorio fue completado';

-- =====================================================
-- VERIFICAR CREACIÓN
-- =====================================================

-- Ver estructura de la tabla
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name = 'reminders'
ORDER BY ordinal_position;

-- Verificar índices
SELECT 
    indexname,
    indexdef
FROM pg_indexes
WHERE tablename = 'reminders';

-- Verificar relaciones
SELECT
    tc.constraint_name,
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
WHERE tc.table_name = 'reminders' 
    AND tc.constraint_type = 'FOREIGN KEY';
