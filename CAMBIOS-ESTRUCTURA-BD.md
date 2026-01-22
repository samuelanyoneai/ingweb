# 🔄 Actualización de Estructura de Base de Datos

## ✅ Cambios Realizados

Se corrigió toda la implementación para adaptarse a la estructura **real** de las tablas en Supabase.

---

## 📊 Tablas Reales Utilizadas

### 1. **users**
```sql
✅ Campos actuales:
- id (uuid)
- username (text)            ← NUEVO
- email (text)
- password_hash (text)
- is_active (boolean)
- last_login (timestamptz)
- two_factor_enabled (bool)  ← NUEVO
- created_at (timestamptz)
- updated_at (timestamptz)

❌ Eliminado: full_name
```

### 2. **employees**
```sql
✅ Campos actuales:
- id (uuid)
- user_id (uuid)
- employee_code (text)       ← NUEVO
- first_name (text)
- last_name (text)
- gender (text)              ← NUEVO
- email_personal (text)      ← CAMBIO (era email)
- phone (text)
- department_id (uuid)
- hire_date (date)
- end_date (date)            ← NUEVO
- job_title (text)           ← CAMBIO (era position)
- salary (numeric)
- manager_id (uuid)          ← NUEVO
- status (text)
- created_at (timestamptz)
- updated_at (timestamptz)

❌ Eliminado: email, position
```

### 3. **attendances** ⚠️ ESTRUCTURA TOTALMENTE DIFERENTE
```sql
✅ Campos actuales:
- id (uuid)
- employee_id (uuid)
- type (text)                ← 'check-in' | 'check-out'
- timestamp (timestamptz)    ← Un timestamp por registro
- source (text)              ← 'web' | 'mobile' | 'biometric'
- latitude (float8)          ← Para geolocalización
- longitude (float8)         ← Para geolocalización
- note (text)
- created_by (uuid)
- created_at (timestamptz)

❌ Eliminado: date, check_in_time, check_out_time, status, 
              hours_worked, location, updated_at

📝 CAMBIO IMPORTANTE:
Antes: 1 registro por día con check_in y check_out
Ahora: 2 registros por día (uno check-in, otro check-out)
```

### 4. **requests**
```sql
✅ Campos actuales:
- id (uuid)
- employee_id (uuid)
- request_type_id (uuid)
- start_date (date)
- end_date (date)
- days (numeric)             ← NUEVO (calculado automáticamente)
- reason (text)
- status (text)              ← 'pending' | 'approved' | 'rejected'
- submitted_at (timestamptz) ← CAMBIO (era created_at)
- resolved_at (timestamptz)  ← CAMBIO (era approved_at)
- resolved_by (uuid)         ← CAMBIO (era approved_by)
- created_at (timestamptz)
- updated_at (timestamptz)

❌ Eliminado: approved_by, approved_at, rejected_reason, attachment_url
```

### 5. **request_types**
```sql
✅ Campos actuales:
- id (uuid)
- code (text)                ← NUEVO
- name (text)
- description (text)

❌ Eliminado: requires_approval
```

### 6. **roles**
```sql
✅ Campos actuales:
- id (uuid)
- name (text)
- description (text)
- created_at (timestamptz)
- updated_at (timestamptz)

❌ Eliminado: level, can_approve_requests
```

---

## 🔧 Archivos Actualizados

### 1. **src/lib/supabase.ts**
- ✅ Tipos TypeScript actualizados para todas las tablas
- ✅ Reflejan la estructura real de Supabase

### 2. **src/api/attendances.ts**
- ✅ Cambiado de registros individuales a pares check-in/check-out
- ✅ Nueva función `groupAttendancesByDay()` para agrupar registros
- ✅ Tipo `AttendancePair` para representar un día completo
- ✅ Cálculo de horas trabajadas en el frontend
- ✅ Soporte para `type`, `timestamp`, `source`, `note`

### 3. **src/api/requests.ts**
- ✅ Campos cambiados a `resolved_by`, `resolved_at`
- ✅ Cálculo automático de `days`
- ✅ Estados en minúsculas: 'pending', 'approved', 'rejected'
- ✅ Campo `code` en request_types
- ✅ Campo `email_personal` y `job_title` en joins

### 4. **src/api/auth.ts**
- ✅ Campo `username` en lugar de `full_name`
- ✅ Campo `job_title` en lugar de `position`
- ✅ Campo `email_personal` en employees

### 5. **src/store/attendanceStore.ts**
- ✅ Usa `AttendancePair` en lugar de `Attendance`
- ✅ Recarga `todayAttendance` después de check-in/check-out

### 6. **src/pages/AttendancePage.tsx**
- ✅ Muestra `checkIn.timestamp` y `checkOut.timestamp`
- ✅ Calcula estado (tarde, completo, en curso) desde timestamps
- ✅ Campo de nota en lugar de selector de ubicación
- ✅ Tabla agrupa por fecha con pares de registros

### 7. **src/pages/PermissionsPage.tsx**
- ✅ Estados en minúsculas con función `statusLabel()` para mostrar
- ✅ Comparaciones con 'pending', 'approved', 'rejected'

### 8. **database-setup.sql**
- ✅ Completamente reescrito con tipos correctos
- ✅ Incluye `employee_code`, `gender`, `two_factor_enabled`
- ✅ Attendances con `type` y `timestamp` separados
- ✅ Requests con `days`, `resolved_by`, `resolved_at`
- ✅ Request_types con `code`

---

## 📝 Script SQL Actualizado

El archivo `database-setup.sql` ahora incluye:

1. **6 usuarios** con `username` y `two_factor_enabled`
2. **6 empleados** con `employee_code`, `gender`, `job_title`, `email_personal`
3. **~36 registros de asistencia** (check-in + check-out para 3 empleados × 7 días)
4. **4 solicitudes de permisos** con estados en minúsculas
5. **5 tipos de solicitud** con códigos: VACATION, SICK, PERSONAL, TRAINING, OTHER

---

## 🎯 Diferencias Clave

### Asistencias - Antes vs Ahora

**ANTES:**
```sql
| id | employee_id | date | check_in | check_out | hours | status |
|----|-------------|------|----------|-----------|-------|--------|
| 1  | emp-juan    | 2024 | 08:00    | 17:00     | 9.0   | present|
```

**AHORA:**
```sql
| id | employee_id | type      | timestamp           | source |
|----|-------------|-----------|---------------------|--------|
| 1  | emp-juan    | check-in  | 2024-12-10 08:00:00 | web    |
| 2  | emp-juan    | check-out | 2024-12-10 17:00:00 | web    |
```

### Permisos - Antes vs Ahora

**ANTES:**
```sql
status: 'Pendiente' | 'Aprobado' | 'Rechazado'
approved_by, approved_at, rejected_reason
```

**AHORA:**
```sql
status: 'pending' | 'approved' | 'rejected'
resolved_by, resolved_at, days (numeric)
```

---

## ✅ Estado Actual

- ✅ Proyecto compila sin errores (npm run build exitoso)
- ✅ Tipos TypeScript coinciden con la BD real
- ✅ Script SQL con tipos correctos
- ✅ Todas las APIs actualizadas
- ✅ UI adaptada a la nueva estructura
- ✅ Sin warnings de TypeScript

---

## 🚀 Para Ejecutar

1. **Eliminar datos antiguos** (si ejecutaste el script anterior):
```sql
DELETE FROM attendances;
DELETE FROM requests;
DELETE FROM employees;
DELETE FROM user_roles;
DELETE FROM users;
DELETE FROM roles;
DELETE FROM request_types;
```

2. **Ejecutar nuevo script**:
   - Copia `database-setup.sql` completo
   - Pégalo en Supabase SQL Editor
   - Click en Run

3. **Iniciar proyecto**:
```bash
npm run dev
```

4. **Login con**:
   - `juan@punto.com` / `password`
   - `manager@punto.com` / `password`

---

## 📊 Tablas Usadas (Resumen)

| Tabla | Campos Clave | Uso |
|-------|--------------|-----|
| users | username, email, two_factor_enabled | Autenticación |
| employees | employee_code, job_title, email_personal | Info empleados |
| roles | name, description | Roles del sistema |
| user_roles | user_id, role_id | Asignación de roles |
| attendances | type, timestamp, source | Check-in/out |
| requests | days, resolved_by, resolved_at | Permisos |
| request_types | code, name | Tipos de permisos |
| departments | name | Organización |

**Total: 8 tablas de 21 disponibles**

---

## ✨ Mejoras de la Nueva Estructura

1. **Asistencias más flexibles**: Permite múltiples tipos de registros
2. **Geolocalización**: Campos latitude/longitude para futuras features
3. **Trazabilidad**: Campo `source` para saber de dónde vino el registro
4. **Cálculo automático**: Campo `days` calculado automáticamente
5. **Nomenclatura consistente**: `resolved_by` en lugar de mezclar approved/rejected

---

¡El proyecto está ahora adaptado a la estructura real de tu base de datos! 🎉

