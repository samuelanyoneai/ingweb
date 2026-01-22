-- =====================================================
-- CREAR TABLA DE ARCHIVOS ADJUNTOS DE TAREAS
-- =====================================================

-- Tabla para almacenar archivos de avance de las tareas
CREATE TABLE IF NOT EXISTS task_attachments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    file_url TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_size INTEGER,
    file_type TEXT,
    uploaded_by_employee_id UUID REFERENCES employees(id),
    uploaded_by_name TEXT,
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT fk_task
        FOREIGN KEY(task_id) 
        REFERENCES tasks(id)
        ON DELETE CASCADE
);

-- Índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_task_attachments_task_id 
    ON task_attachments(task_id);

CREATE INDEX IF NOT EXISTS idx_task_attachments_uploaded_by 
    ON task_attachments(uploaded_by_employee_id);

CREATE INDEX IF NOT EXISTS idx_task_attachments_created_at 
    ON task_attachments(created_at DESC);

-- Comentarios descriptivos
COMMENT ON TABLE task_attachments IS 'Archivos adjuntos de avance para las tareas';
COMMENT ON COLUMN task_attachments.task_id IS 'ID de la tarea a la que pertenece el archivo';
COMMENT ON COLUMN task_attachments.file_url IS 'URL pública del archivo en Supabase Storage';
COMMENT ON COLUMN task_attachments.file_name IS 'Nombre original del archivo';
COMMENT ON COLUMN task_attachments.file_size IS 'Tamaño del archivo en bytes';
COMMENT ON COLUMN task_attachments.uploaded_by_employee_id IS 'ID del empleado que subió el archivo';
COMMENT ON COLUMN task_attachments.comment IS 'Comentario o nota sobre el avance';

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
WHERE table_name = 'task_attachments'
ORDER BY ordinal_position;

-- Verificar índices
SELECT 
    indexname,
    indexdef
FROM pg_indexes
WHERE tablename = 'task_attachments';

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
WHERE tc.table_name = 'task_attachments' 
    AND tc.constraint_type = 'FOREIGN KEY';
