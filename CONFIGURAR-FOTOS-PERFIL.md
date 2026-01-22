# Configuración de Fotos de Perfil

Este documento explica cómo configurar el sistema de fotos de perfil para empleados y administradores.

## 1. Actualizar Base de Datos

Ejecuta el siguiente script SQL en tu base de datos de Supabase para agregar los campos necesarios:

```sql
-- Ejecutar: add-profile-picture.sql
```

Ve al **SQL Editor** en Supabase y ejecuta el contenido del archivo `add-profile-picture.sql`.

## 2. Configurar Supabase Storage

### Crear el Bucket "avatars"

1. Ve a **Storage** en tu dashboard de Supabase
2. Haz clic en **"New bucket"**
3. Configura el bucket con los siguientes datos:
   - **Name**: `avatars`
   - **Public bucket**: ✅ Activado (para que las imágenes sean públicas)
4. Haz clic en **"Create bucket"**

### Configurar Políticas de Seguridad (RLS)

Después de crear el bucket, configura las políticas de acceso:

1. Ve a **Storage** > **Policies** > **avatars**
2. Agrega las siguientes políticas:

#### Política 1: Permitir a todos ver las fotos (SELECT)

```sql
CREATE POLICY "Public Access to Avatars"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');
```

#### Política 2: Permitir a usuarios autenticados subir fotos (INSERT)

```sql
CREATE POLICY "Authenticated users can upload avatars"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'avatars');
```

#### Política 3: Permitir a usuarios actualizar sus propias fotos (UPDATE)

```sql
CREATE POLICY "Users can update their own avatars"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'avatars');
```

#### Política 4: Permitir a usuarios eliminar sus propias fotos (DELETE)

```sql
CREATE POLICY "Users can delete their own avatars"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'avatars');
```

## 3. Verificar la Configuración

1. Inicia sesión en tu aplicación
2. Ve a tu perfil (ícono de usuario en la barra superior)
3. Haz clic en el ícono de cámara sobre tu foto de perfil
4. Selecciona una imagen (máximo 5MB)
5. La imagen debería subirse y mostrarse inmediatamente

## 4. Características Implementadas

### Para Empleados y Administradores:

- ✅ **Ver información real**: Nombre de empresa, departamento, fecha de ingreso, código de empleado
- ✅ **Subir foto de perfil**: Hacer clic en el ícono de cámara para cambiar la foto
- ✅ **Editar perfil**: Actualizar teléfono y biografía personal
- ✅ **Foto persistente**: La foto se guarda en Supabase Storage y queda asociada al empleado
- ✅ **Avatar visible en toda la app**: La foto se muestra en el sidebar, topbar y perfil

## 5. Limitaciones

- Tamaño máximo de imagen: **5MB**
- Formatos soportados: **JPG, PNG, GIF, WEBP**
- Las fotos son públicas (cualquiera con el link puede verlas)

## 6. Solución de Problemas

### Error al subir imagen

**Problema**: "Error al subir la foto de perfil"

**Solución**:
1. Verifica que el bucket "avatars" existe en Supabase Storage
2. Verifica que el bucket es público
3. Verifica que las políticas de seguridad están configuradas correctamente
4. Verifica que el archivo es menor a 5MB

### La imagen no se muestra

**Problema**: La imagen se sube pero no se ve

**Solución**:
1. Verifica que el bucket "avatars" es público
2. Abre la consola del navegador y verifica la URL de la imagen
3. Intenta acceder a la URL directamente en el navegador

### Error de permisos

**Problema**: "Row Level Security" error

**Solución**:
1. Verifica que las políticas de RLS están configuradas en Storage
2. Verifica que el usuario está autenticado correctamente

## 7. Estructura de Almacenamiento

Las fotos se guardan en Supabase Storage con la siguiente estructura:

```
avatars/
  └── profile-pictures/
      ├── {employeeId}-{timestamp}.jpg
      ├── {employeeId}-{timestamp}.png
      └── ...
```

Cada foto se nombra con el ID del empleado y un timestamp para evitar colisiones.
