-- =====================================================
-- AGREGAR SOPORTE PARA DOCUMENTOS EN SOLICITUDES
-- =====================================================

-- Agregar columna para URL del documento adjunto
ALTER TABLE requests 
ADD COLUMN IF NOT EXISTS attachment_url TEXT;

-- Agregar comentario descriptivo
COMMENT ON COLUMN requests.attachment_url IS 'URL del documento adjunto (certificado médico, constancia, etc.)';

-- =====================================================
-- CREAR BUCKET DE STORAGE PARA DOCUMENTOS
-- =====================================================
-- Ejecuta esto en el SQL Editor de Supabase:
-- 
-- INSERT INTO storage.buckets (id, name, public) 
-- VALUES ('request-documents', 'request-documents', true)
-- ON CONFLICT (id) DO NOTHING;
--
-- O créalo manualmente en: Storage > New Bucket > "request-documents" > Public

-- =====================================================
-- NOTAS
-- =====================================================
-- Los tipos de solicitud que requieren documento obligatorio:
-- - STUDY / Capacitación: Certificado de asistencia/aprobación
-- - SICK / Enfermedad: Certificado médico
-- - OTHER / Otro: Condicional (declaración, citación, etc.)
--
-- Los tipos que NO requieren documento:
-- - PERSONAL
-- - VACATION
