-- Ejecuta esto en Supabase para ver las columnas de shifts
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'shifts' 
ORDER BY ordinal_position;

-- Y también ver si hay shifts insertados
SELECT * FROM shifts;
