-- Ejecuta esto en Supabase para ver las columnas de employee_shifts
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'employee_shifts' 
ORDER BY ordinal_position;
