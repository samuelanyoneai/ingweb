-- =====================================================
-- AGREGAR CAMPO DE FOTO DE PERFIL A LA TABLA EMPLOYEES
-- =====================================================

-- Agregar columna para almacenar URL de la foto de perfil
ALTER TABLE employees 
ADD COLUMN IF NOT EXISTS profile_picture_url TEXT;

-- Agregar columna para bio/descripción personal
ALTER TABLE employees 
ADD COLUMN IF NOT EXISTS bio TEXT;

-- Comentarios para documentar los campos
COMMENT ON COLUMN employees.profile_picture_url IS 'URL de la foto de perfil del empleado (puede ser URL de Supabase Storage o externa)';
COMMENT ON COLUMN employees.bio IS 'Biografía o descripción personal del empleado';

-- Confirmar cambios
SELECT 'Campos profile_picture_url y bio agregados exitosamente a la tabla employees' AS resultado;
