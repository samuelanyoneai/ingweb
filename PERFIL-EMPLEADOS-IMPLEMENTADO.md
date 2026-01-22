# Sistema de Perfil de Empleados - Implementación Completa

## 📋 Resumen

Se ha implementado un sistema completo de perfiles de usuario que permite a empleados y administradores:

1. ✅ Ver su información real (empresa, departamento, cargo, etc.)
2. ✅ Editar su perfil personal (teléfono, biografía)
3. ✅ Subir y actualizar su foto de perfil
4. ✅ Las fotos se guardan permanentemente en Supabase Storage
5. ✅ Las fotos se muestran en toda la aplicación (TopBar, Perfil)

## 🗂️ Archivos Modificados/Creados

### 1. Scripts SQL

- **`add-profile-picture.sql`** - Agrega campos `profile_picture_url` y `bio` a la tabla `employees`

### 2. API Backend

- **`src/api/auth.ts`** - Actualizado para cargar y retornar el `avatarUrl` del empleado al hacer login
- **`src/api/employees.ts`** - Agregadas nuevas funciones:
  - `updateMyProfile()` - Actualizar teléfono y biografía
  - `uploadProfilePicture()` - Subir foto a Supabase Storage
  - `getMyCompleteProfile()` - Obtener perfil completo con empresa y departamento

### 3. Types

- **`src/api/employees.ts`** - Actualizado tipo `Employee` para incluir:
  - `profile_picture_url: string | null`
  - `bio: string | null`
  - `company_id: string | null`
  - `company?: { name: string }`

### 4. Store

- **`src/store/appStore.ts`** - Agregada función `updateUser()` para actualizar el avatar en el estado global

### 5. Componentes

- **`src/components/profiles/MyProfile.tsx`** - Completamente rediseñado:
  - Carga datos reales del empleado desde la base de datos
  - Muestra nombre de empresa, departamento, fecha de ingreso, código de empleado
  - Permite editar teléfono y biografía mediante un modal
  - Permite subir/cambiar foto de perfil con preview inmediato
  - Validación de archivos (máx 5MB, solo imágenes)

- **`src/components/navigation/TopBar.tsx`** - Actualizado para mostrar la foto de perfil del usuario en el avatar del header

### 6. Documentación

- **`CONFIGURAR-FOTOS-PERFIL.md`** - Guía completa de configuración del sistema de fotos de perfil
- **`PERFIL-EMPLEADOS-IMPLEMENTADO.md`** - Este archivo

## 🚀 Pasos para Activar

### 1. Ejecutar Script SQL

```bash
# En el SQL Editor de Supabase, ejecutar:
add-profile-picture.sql
```

### 2. Crear Bucket en Supabase Storage

1. Ve a **Storage** en Supabase
2. Crea un bucket llamado `avatars`
3. Marca el bucket como **público**

### 3. Configurar Políticas de Seguridad

Ejecuta en el SQL Editor:

```sql
-- Permitir ver todas las fotos
CREATE POLICY "Public Access to Avatars"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');

-- Permitir subir fotos (usuarios autenticados)
CREATE POLICY "Authenticated users can upload avatars"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'avatars');

-- Permitir actualizar fotos
CREATE POLICY "Users can update their own avatars"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'avatars');

-- Permitir eliminar fotos
CREATE POLICY "Users can delete their own avatars"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'avatars');
```

### 4. Reiniciar la Aplicación

```bash
npm run dev
```

## 💡 Cómo Usar

### Como Empleado/Administrador:

1. **Ver perfil**: Haz clic en tu avatar en el TopBar y selecciona "Perfil"
2. **Cambiar foto**: Haz clic en el ícono de cámara sobre tu foto actual
3. **Editar información**: Haz clic en "Editar Perfil" para actualizar teléfono y biografía

### Información Mostrada:

- ✅ Nombre completo
- ✅ Cargo/Puesto
- ✅ Email corporativo
- ✅ Email personal
- ✅ Teléfono
- ✅ Empresa a la que pertenece
- ✅ Departamento
- ✅ Fecha de ingreso
- ✅ Código de empleado
- ✅ Biografía personal

## 🎨 Características Técnicas

### Subida de Imágenes

- **Tamaño máximo**: 5MB
- **Formatos soportados**: JPG, PNG, GIF, WEBP
- **Almacenamiento**: Supabase Storage (bucket `avatars`)
- **Nomenclatura**: `{employeeId}-{timestamp}.{ext}`
- **URL pública**: Se genera automáticamente y se guarda en la BD

### Validaciones

- ✅ Validación de tamaño de archivo
- ✅ Validación de tipo de archivo
- ✅ Preview inmediato después de subir
- ✅ Manejo de errores con mensajes claros

### Persistencia

- La foto se guarda en `employees.profile_picture_url`
- La biografía se guarda en `employees.bio`
- El teléfono se actualiza en `employees.phone`
- Los cambios se sincronizan con el estado global de la app

## 🔧 Solución de Problemas

### Error al subir imagen

**Síntoma**: "Error al subir la foto de perfil"

**Soluciones**:
1. Verifica que el bucket `avatars` existe y es público
2. Verifica que las políticas RLS están configuradas
3. Verifica que la imagen es menor a 5MB

### No aparece información real

**Síntoma**: No se muestra la empresa o departamento

**Soluciones**:
1. Verifica que el usuario tiene un `employeeId` válido
2. Verifica que el empleado está asociado a una empresa (`company_id`)
3. Revisa la consola del navegador por errores de API

### La foto no se actualiza en toda la app

**Síntoma**: La foto cambia en el perfil pero no en el TopBar

**Soluciones**:
1. Refresca la página (F5)
2. El `avatarUrl` se actualiza en el store global, si no se ve revisa la implementación de `updateUser()`

## 📊 Estructura de Datos

### Tabla `employees`

```sql
profile_picture_url TEXT    -- URL pública de la foto
bio TEXT                     -- Biografía personal
phone TEXT                   -- Teléfono de contacto
company_id UUID              -- ID de la empresa
department_id UUID           -- ID del departamento
```

### Supabase Storage

```
avatars/
  └── profile-pictures/
      ├── {employee-uuid}-{timestamp}.jpg
      ├── {employee-uuid}-{timestamp}.png
      └── ...
```

## ✅ Testing

### Flujo de Testing Recomendado:

1. Inicia sesión como empleado
2. Ve a tu perfil
3. Verifica que aparece tu información real
4. Haz clic en "Editar Perfil" y actualiza tu biografía
5. Guarda los cambios y verifica que se reflejan
6. Haz clic en el ícono de cámara
7. Sube una imagen (< 5MB)
8. Verifica que aparece en el perfil
9. Verifica que aparece en el TopBar
10. Cierra sesión y vuelve a iniciar sesión
11. Verifica que la foto persiste

## 🎯 Próximos Pasos (Opcionales)

- [ ] Recorte de imágenes antes de subir
- [ ] Compresión automática de imágenes grandes
- [ ] Galería de avatares predeterminados
- [ ] Permitir editar más campos (dirección, fecha de nacimiento, etc.)
- [ ] Historial de cambios de perfil
- [ ] Validación de formato de teléfono
