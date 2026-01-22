# 🚀 Configuración del Backend con Supabase

## Módulos Implementados

Este proyecto incluye backend completo para:
1. **Control de Asistencia** (Check-in/Check-out)
2. **Gestión de Permisos Laborales** (Solicitudes y Aprobaciones)

---

## 📋 Requisitos Previos

- Cuenta de Supabase (https://supabase.com)
- Node.js 18+ instalado
- Las tablas de la base de datos deben estar creadas en Supabase

---

## ⚙️ Paso 1: Configurar Variables de Entorno

1. Copia las credenciales de Supabase que ya tienes:
   - **URL**: `https://awxukfqopzdiatebxjwn.supabase.co`
   - **Anon Key**: (ya proporcionada)

2. Crea un archivo `.env` en la raíz del proyecto con este contenido:

```env
VITE_SUPABASE_URL=https://awxukfqopzdiatebxjwn.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF3eHVrZnFvcHpkaWF0ZWJ4anduIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzQxMzI0NzgsImV4cCI6MjA0OTcwODQ3OH0.dTaIxB9L-fMPE4M_P8e0gBzMz8Hu5hMV6q5KpXqYDyE
```

---

## 🗄️ Paso 2: Inicializar la Base de Datos

### Opción A: Usando el SQL Editor de Supabase (Recomendado)

1. Accede a tu proyecto en https://supabase.com
2. Ve a **SQL Editor** en el menú lateral
3. Abre el archivo `database-setup.sql` de este proyecto
4. Copia y pega el contenido completo en el editor
5. Haz clic en **Run** para ejecutar el script

### Opción B: Usando la CLI de Supabase

```bash
# Si tienes la CLI instalada
supabase db push
```

---

## 📊 Paso 3: Verificar las Tablas

Asegúrate de que estas tablas existan en tu base de datos:

### Tablas Principales:
- ✅ `users` - Usuarios del sistema
- ✅ `employees` - Información de empleados
- ✅ `roles` - Roles del sistema
- ✅ `user_roles` - Relación usuarios-roles
- ✅ `attendances` - Registros de asistencia
- ✅ `requests` - Solicitudes de permisos
- ✅ `request_types` - Tipos de solicitudes
- ✅ `departments` - Departamentos

---

## 👥 Paso 4: Usuarios de Prueba

El script `database-setup.sql` crea estos usuarios automáticamente:

| Email | Contraseña | Rol | Employee ID |
|-------|-----------|-----|-------------|
| admin@punto.com | password | SuperAdmin | emp-admin |
| rrhh@punto.com | password | AdminRRHH | emp-rrhh |
| manager@punto.com | password | Manager | emp-manager |
| juan@punto.com | password | Empleado | emp-juan |
| samuel@punto.com | password | Empleado | emp-samuel |
| camilo@punto.com | password | Empleado | emp-camilo |

---

## 🚀 Paso 5: Instalar Dependencias y Ejecutar

```bash
# Instalar dependencias (si no lo hiciste ya)
npm install

# Iniciar el servidor de desarrollo
npm run dev
```

---

## 🔐 Configuración de Seguridad (Row Level Security)

### Para Producción:

1. Ve a **Authentication > Policies** en Supabase
2. Habilita RLS para todas las tablas
3. Crea políticas básicas:

```sql
-- Política para attendances (empleados ven solo su asistencia)
CREATE POLICY "Employees can view own attendances"
ON attendances FOR SELECT
USING (auth.uid()::text IN (
  SELECT user_id::text FROM employees WHERE id = employee_id
));

-- Política para requests (empleados ven solo sus solicitudes)
CREATE POLICY "Employees can view own requests"
ON requests FOR SELECT
USING (auth.uid()::text IN (
  SELECT user_id::text FROM employees WHERE id = employee_id
));

-- Managers y admins pueden ver todo
CREATE POLICY "Managers can view all attendances"
ON attendances FOR SELECT
USING (auth.uid()::text IN (
  SELECT user_id::text FROM user_roles 
  WHERE role_id IN ('role-superadmin', 'role-adminrrhh', 'role-manager')
));
```

---

## 🧪 Probar las Funcionalidades

### 1. Control de Asistencia
1. Inicia sesión con `juan@punto.com` / `password`
2. Ve a **Asistencia** en el menú
3. Haz clic en **Registrar Entrada**
4. Verás tu asistencia del día
5. Haz clic en **Registrar Salida**
6. Se calculan automáticamente las horas trabajadas

### 2. Gestión de Permisos
1. Inicia sesión con `juan@punto.com` / `password`
2. Ve a **Permisos** en el menú
3. Haz clic en **Solicitar Permiso**
4. Llena el formulario y envía
5. Cierra sesión

6. Inicia sesión con `manager@punto.com` / `password`
7. Ve a **Permisos**
8. Verás todas las solicitudes pendientes
9. Puedes **Aprobar** o **Rechazar** solicitudes

---

## 📁 Estructura del Backend

```
src/
├── lib/
│   └── supabase.ts          # Cliente de Supabase
├── api/
│   ├── auth.ts              # Autenticación
│   ├── attendances.ts       # API de asistencias
│   └── requests.ts          # API de permisos
└── store/
    ├── attendanceStore.ts   # Store de asistencias
    └── permissionsStore.ts  # Store de permisos
```

---

## 🔧 Funcionalidades Implementadas

### Módulo de Asistencia
- ✅ Registro de entrada (check-in)
- ✅ Registro de salida (check-out)
- ✅ Cálculo automático de horas trabajadas
- ✅ Historial de asistencias
- ✅ Estadísticas mensuales
- ✅ Control de ubicación (oficina/remoto/campo)
- ✅ Vista para empleados y administradores

### Módulo de Permisos
- ✅ Solicitud de permisos (Vacaciones, Enfermedad, Personal, etc.)
- ✅ Aprobación/Rechazo de solicitudes
- ✅ Historial de solicitudes
- ✅ Tipos de permisos configurables
- ✅ Vista por roles (Empleado ve lo suyo, Manager ve todo)
- ✅ Razones de rechazo

---

## ⚠️ Notas Importantes

1. **Contraseñas**: Las contraseñas están sin hashear para facilitar el testing. En producción, implementa bcrypt.

2. **Autenticación**: Actualmente usa un token simple. Para producción, implementa JWT real.

3. **IDs**: Los IDs de ejemplo son UUIDs estáticos. Supabase genera UUIDs automáticamente para nuevos registros.

4. **RLS**: Las políticas de seguridad están deshabilitadas por defecto para facilitar el desarrollo. Habilítalas en producción.

---

## 🐛 Solución de Problemas

### Error: "Missing Supabase environment variables"
- Asegúrate de que el archivo `.env` existe en la raíz
- Verifica que las variables comiencen con `VITE_`
- Reinicia el servidor de desarrollo

### Error: "relation does not exist"
- Ejecuta el script `database-setup.sql` en Supabase
- Verifica que las tablas existan en el SQL Editor

### No puedo iniciar sesión
- Verifica que el usuario existe en la tabla `users`
- Verifica que `is_active` sea `true`
- Verifica que el empleado esté vinculado en la tabla `employees`

### No veo mi employeeId
- Asegúrate de que existe un registro en `employees` con tu `user_id`
- Verifica la relación en `employees.user_id`

---

## 📞 Soporte

Si tienes problemas con la configuración, revisa:
1. Los logs del navegador (F12 > Console)
2. Los logs de Supabase (Dashboard > Logs)
3. Que todas las tablas tengan las columnas correctas

---

## 🎉 ¡Listo!

Tu backend está completamente configurado y funcional. Ahora puedes:
- Registrar asistencias
- Solicitar permisos
- Aprobar/rechazar solicitudes
- Ver estadísticas
- Gestionar empleados

¡Disfruta de tu sistema de gestión PYMES!

