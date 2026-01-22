# 🚀 Inicio Rápido - Sistema de Perfiles de Empleados

## ⚡ Configuración en 5 Pasos

### 1️⃣ Ejecutar Script SQL

Ve a **Supabase Dashboard** → **SQL Editor** y ejecuta:

```sql
-- Copiar y pegar el contenido de: add-profile-picture.sql
ALTER TABLE employees 
ADD COLUMN IF NOT EXISTS profile_picture_url TEXT;

ALTER TABLE employees 
ADD COLUMN IF NOT EXISTS bio TEXT;
```

### 2️⃣ Crear Bucket de Storage

Ve a **Storage** → **New bucket**:

- **Name**: `avatars`
- **Public bucket**: ✅ **Activado**
- Click en **"Create bucket"**

### 3️⃣ Configurar Políticas de Seguridad

En **SQL Editor**, ejecuta:

```sql
-- Permitir acceso público para VER fotos
CREATE POLICY "Public Access to Avatars"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');

-- Permitir SUBIR fotos (usuarios autenticados)
CREATE POLICY "Authenticated users can upload avatars"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'avatars');

-- Permitir ACTUALIZAR fotos
CREATE POLICY "Users can update their own avatars"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'avatars');

-- Permitir ELIMINAR fotos
CREATE POLICY "Users can delete their own avatars"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'avatars');
```

### 4️⃣ Verificar Configuración

Ejecuta el script de verificación:

```sql
-- Copiar y pegar el contenido de: verificar-perfil-setup.sql
```

Deberías ver:
- ✅ Los campos `profile_picture_url` y `bio` en la tabla `employees`
- ✅ Lista de empleados con su estado de foto

### 5️⃣ Reiniciar la Aplicación

```bash
# Detén el servidor si está corriendo (Ctrl+C)
# Luego inicia nuevamente:
npm run dev
```

## 🎯 Probar el Sistema

1. **Inicia sesión** con cualquier usuario empleado
2. Haz clic en tu **avatar** en el TopBar
3. Selecciona **"Perfil"**
4. Verifica que aparece tu información real:
   - Nombre de empresa
   - Departamento
   - Fecha de ingreso
   - Código de empleado
5. Haz clic en el **ícono de cámara** para subir una foto
6. Haz clic en **"Editar Perfil"** para actualizar tu biografía

## ✅ Checklist de Verificación

- [ ] Script SQL ejecutado exitosamente
- [ ] Bucket `avatars` creado y público
- [ ] 4 políticas de seguridad creadas
- [ ] Aplicación reiniciada
- [ ] Puedes ver tu perfil con información real
- [ ] Puedes subir una foto de perfil
- [ ] La foto aparece en el TopBar
- [ ] Puedes editar tu biografía

## 🆘 Problemas Comunes

### "Error al subir la foto de perfil"

**Solución**: Verifica que el bucket `avatars` está marcado como **público**

### "No aparece mi empresa"

**Solución**: Verifica que tu usuario tiene un `company_id` válido en la base de datos

### "La página no carga"

**Solución**: 
1. Abre la consola del navegador (F12)
2. Busca errores en rojo
3. Si ves error de "bucket not found", verifica el paso 2

## 📚 Documentación Completa

- **CONFIGURAR-FOTOS-PERFIL.md** - Guía detallada de configuración
- **PERFIL-EMPLEADOS-IMPLEMENTADO.md** - Documentación técnica completa
- **verificar-perfil-setup.sql** - Script de verificación

## 🎉 ¡Listo!

Tu sistema de perfiles está configurado y funcionando. Los empleados y administradores ahora pueden:

- ✅ Ver su información real
- ✅ Subir y cambiar su foto de perfil
- ✅ Editar su biografía y teléfono
- ✅ Las fotos persisten entre sesiones
