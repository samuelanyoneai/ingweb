# 🚀 Inicio Rápido - Backend de Asistencia y Permisos

## ✅ Lo que se ha implementado

### 1. **Backend completo con Supabase**
- Cliente de Supabase configurado
- APIs RESTful para asistencias y permisos
- Autenticación con base de datos real
- Stores de estado conectados a la BD

### 2. **Módulo de Control de Asistencia** (NUEVO)
- ✅ Página completa de asistencia
- ✅ Check-in/Check-out funcional
- ✅ Cálculo automático de horas trabajadas
- ✅ Historial de asistencias
- ✅ Estadísticas mensuales
- ✅ Vista diferenciada por roles

### 3. **Módulo de Gestión de Permisos** (ACTUALIZADO)
- ✅ Conectado a base de datos real
- ✅ Sin datos hardcoded
- ✅ Solicitudes guardadas en Supabase
- ✅ Aprobaciones/Rechazos persistentes
- ✅ Tipos de permisos configurables

---

## 📦 Configuración en 3 Pasos

### Paso 1: Variables de Entorno
Crea un archivo `.env` en la raíz con:

```env
VITE_SUPABASE_URL=https://awxukfqopzdiatebxjwn.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF3eHVrZnFvcHpkaWF0ZWJ4anduIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzQxMzI0NzgsImV4cCI6MjA0OTcwODQ3OH0.dTaIxB9L-fMPE4M_P8e0gBzMz8Hu5hMV6q5KpXqYDyE
```

### Paso 2: Ejecutar Script SQL
1. Ve a https://supabase.com
2. Abre SQL Editor
3. Ejecuta el archivo `database-setup.sql`

### Paso 3: Iniciar Proyecto
```bash
npm install
npm run dev
```

---

## 🔑 Usuarios de Prueba

Usa estas credenciales para probar:

```
Empleados:
- juan@punto.com / password
- samuel@punto.com / password
- camilo@punto.com / password

Administradores:
- admin@punto.com / password (SuperAdmin)
- rrhh@punto.com / password (Admin RRHH)
- manager@punto.com / password (Manager)
```

---

## 🎯 Funcionalidades por Rol

### Como Empleado (juan@punto.com)
1. **Asistencia**:
   - Registrar entrada/salida
   - Ver tu historial de asistencia
   - Ver estadísticas personales

2. **Permisos**:
   - Solicitar permisos
   - Ver tus solicitudes
   - Ver estado de aprobación

### Como Manager (manager@punto.com)
1. **Asistencia**:
   - Ver asistencia de todos los empleados
   - Estadísticas generales del equipo

2. **Permisos**:
   - Ver todas las solicitudes
   - Aprobar/Rechazar solicitudes
   - Ver historial completo

---

## 📋 Archivos Clave Creados

```
Backend:
├── src/lib/supabase.ts              # Cliente Supabase
├── src/api/auth.ts                  # Auth con BD real
├── src/api/attendances.ts           # API asistencias
├── src/api/requests.ts              # API permisos
├── src/store/attendanceStore.ts     # Store asistencias
└── src/store/permissionsStore.ts    # Store permisos (actualizado)

Frontend:
├── src/pages/AttendancePage.tsx     # Página de asistencia (NUEVA)
└── src/pages/PermissionsPage.tsx    # Página de permisos (actualizada)

Base de Datos:
└── database-setup.sql               # Script de inicialización
```

---

## 🔄 Flujo de Trabajo

### Registrar Asistencia:
1. Empleado hace login
2. Va a "Asistencia"
3. Click en "Registrar Entrada" → Guarda en BD
4. Al final del día: "Registrar Salida" → Calcula horas

### Solicitar Permiso:
1. Empleado hace login
2. Va a "Permisos"
3. Click en "Solicitar Permiso"
4. Llena formulario → Guarda en BD con status "Pendiente"

### Aprobar Permiso:
1. Manager hace login
2. Va a "Permisos"
3. Ve todas las solicitudes pendientes
4. Click en ✓ para aprobar o ✗ para rechazar
5. Se actualiza en BD y empleado puede verlo

---

## 🎨 Interfaz

### Página de Asistencia
- Card grande con hora de entrada/salida
- Botones para check-in/check-out
- Selector de ubicación (oficina/remoto/campo)
- Estadísticas del mes (presente, tarde, ausente, remoto)
- Tabla de historial

### Página de Permisos
- Botón "Solicitar Permiso" (solo empleados)
- Formulario modal con tipo, fechas, motivo
- Tabla responsive con todas las solicitudes
- Badges de colores por estado
- Botones de aprobar/rechazar (solo managers)

---

## 🛠️ Tecnologías Usadas

- **Supabase**: Backend as a Service (PostgreSQL)
- **@supabase/supabase-js**: Cliente oficial
- **Zustand**: Gestión de estado
- **React Router**: Rutas
- **Tailwind CSS**: Estilos
- **Lucide React**: Iconos

---

## ⚡ Características Técnicas

### Sin Datos Hardcoded
- ❌ Ya NO usa localStorage
- ✅ Todo se guarda en Supabase
- ✅ Datos persistentes entre sesiones
- ✅ Compartidos entre usuarios

### Cálculos Automáticos
- Horas trabajadas (entrada - salida)
- Estadísticas mensuales
- Conteo de asistencias por tipo

### Seguridad
- Autenticación con BD
- Validación de roles
- Filtros por employeeId
- Preparado para RLS (Row Level Security)

---

## 📚 Documentación Completa

Lee `BACKEND-SETUP.md` para:
- Configuración detallada de Supabase
- Políticas de seguridad (RLS)
- Solución de problemas
- Estructura completa del proyecto

---

## ✅ Checklist de Verificación

- [ ] Archivo `.env` creado con credenciales
- [ ] Script SQL ejecutado en Supabase
- [ ] `npm install` completado
- [ ] Proyecto corriendo con `npm run dev`
- [ ] Login exitoso con un usuario de prueba
- [ ] Asistencia registrada correctamente
- [ ] Permiso solicitado y guardado en BD
- [ ] Manager puede aprobar/rechazar

---

## 🎉 ¡Todo Listo!

Tu backend está 100% funcional con base de datos real. 

**Ya NO hay valores quemados**, todo se almacena en Supabase y persiste entre sesiones.

¿Necesitas ayuda? Revisa:
- Console del navegador (F12)
- Logs de Supabase
- `BACKEND-SETUP.md` para detalles

