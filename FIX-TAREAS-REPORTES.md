# FIX: Tareas en Reportes (Confusión entre Tasks y Requests)

## ✅ Problema Resuelto

Los reportes mostraban datos incorrectos de tareas. El sistema estaba confundiendo **tareas** (`tasks`) con **permisos/solicitudes** (`requests`), causando que siempre apareciera "1" tarea sin importar el filtro.

---

## 🎯 Problema Detectado

### Síntoma

```
1. Ve a "Reportes"
2. KPI "Tareas Completadas": Muestra 1
3. Filtrar por departamento
4. ❌ Sigue mostrando 1
5. ❌ Los datos no cambian
6. ❌ No coinciden con las tareas reales
```

### Causa Raíz

Dos funciones estaban usando la tabla **incorrecta**:

1. **`getAnalyticsKPIs()`** - KPI de "Tareas Completadas"
   - ❌ Usaba tabla `requests` (permisos/solicitudes)
   - ❌ Filtraba por `status: 'approved'`
   - ✅ Debería usar tabla `tasks` (tareas reales)
   - ✅ Debería filtrar por `status: 'Completada'`

2. **`getTaskStatus()`** - Gráfico de "Estado de Tareas"
   - ❌ Usaba tabla `requests` (permisos/solicitudes)
   - ❌ Estados: approved, pending, rejected
   - ✅ Debería usar tabla `tasks` (tareas reales)
   - ✅ Estados: Completada, En Progreso, Pendiente

---

## 🔧 Solución Implementada

### Fix 1: KPI de "Tareas Completadas"

**Archivo:** `src/api/dashboard.ts`  
**Función:** `getAnalyticsKPIs()`

#### Antes ❌

```typescript
// INCORRECTO: Usando tabla de permisos
const { data: currentRequests } = await supabase
  .from('requests')  // ← TABLA INCORRECTA
  .select('id, employee_id')
  .eq('company_id', companyId)
  .in('employee_id', employeeIds)
  .eq('status', 'approved')  // ← STATUS INCORRECTO
  .gte('resolved_at', dateRanges.currentMonth.start)

const currentTasksCount = currentRequests?.length || 0
```

#### Ahora ✅

```typescript
// CORRECTO: Usando tabla de tareas
const { data: currentTasks } = await supabase
  .from('tasks')  // ← TABLA CORRECTA
  .select('id, assigned_to_employee_id')
  .eq('company_id', companyId)
  .in('assigned_to_employee_id', employeeIds)
  .eq('status', 'Completada')  // ← STATUS CORRECTO
  .gte('completed_at', dateRanges.currentMonth.start)

const currentTasksCount = currentTasks?.length || 0
```

### Fix 2: Gráfico de "Estado de Tareas"

**Archivo:** `src/api/dashboard.ts`  
**Función:** `getTaskStatus()`

#### Antes ❌

```typescript
// INCORRECTO: Usando tabla de permisos
const { data: requests } = await supabase
  .from('requests')  // ← TABLA INCORRECTA
  .select('status')
  .eq('company_id', companyId)

const completed = requests?.filter(r => r.status === 'approved').length || 0
const pending = requests?.filter(r => r.status === 'pending').length || 0
const rejected = requests?.filter(r => r.status === 'rejected').length || 0
```

#### Ahora ✅

```typescript
// CORRECTO: Usando tabla de tareas
const { data: tasks } = await supabase
  .from('tasks')  // ← TABLA CORRECTA
  .select('status')
  .eq('company_id', companyId)

const completed = tasks?.filter(t => t.status === 'Completada').length || 0
const inProgress = tasks?.filter(t => t.status === 'En Progreso' || t.status === 'Iniciada').length || 0
const pending = tasks?.filter(t => t.status === 'Pendiente').length || 0
```

---

## 🗂️ Diferencias entre Tasks y Requests

### Tabla `tasks` (Tareas) ✅

**Propósito:** Gestión de tareas y proyectos

| Campo | Descripción |
|-------|-------------|
| `id` | ID de la tarea |
| `company_id` | Empresa |
| `assigned_to_employee_id` | Empleado asignado |
| `status` | Pendiente, Iniciada, En Progreso, Completada, Cancelada |
| `due_date` | Fecha límite |
| `completed_at` | Fecha de completado |

**Estados válidos:**
- ✅ `Pendiente`
- ✅ `Iniciada`
- ✅ `En Progreso`
- ✅ `Completada`
- ✅ `Cancelada`

### Tabla `requests` (Permisos/Solicitudes) ❌ (para tareas)

**Propósito:** Gestión de permisos y solicitudes de empleados

| Campo | Descripción |
|-------|-------------|
| `id` | ID de la solicitud |
| `company_id` | Empresa |
| `employee_id` | Empleado solicitante |
| `status` | pending, approved, rejected |
| `submitted_at` | Fecha de solicitud |
| `resolved_at` | Fecha de resolución |

**Estados válidos:**
- ✅ `pending` (para permisos)
- ✅ `approved` (para permisos)
- ✅ `rejected` (para permisos)

---

## 📊 Impacto del Fix

### KPI: "Tareas Completadas"

#### Antes ❌
```
Mostraba: 1 tarea (de permisos aprobados)
Filtrar por departamento: 1 (sin cambiar)
Real: 5 tareas completadas
```

#### Ahora ✅
```
Muestra: 5 tareas (de tareas completadas)
Filtrar por Ventas: 2 tareas
Filtrar por IT: 3 tareas
✅ Datos correctos
```

### Gráfico: "Estado de Tareas"

#### Antes ❌
```
Completadas: 50% (basado en permisos aprobados)
En Progreso: 30% (basado en permisos pendientes)
Pendientes: 20% (basado en permisos rechazados)
❌ No representa el estado real de las tareas
```

#### Ahora ✅
```
Completadas: 40% (tareas con status 'Completada')
En Progreso: 35% (tareas con status 'En Progreso' o 'Iniciada')
Pendientes: 25% (tareas con status 'Pendiente')
✅ Representa el estado real de las tareas
```

---

## 🧪 Cómo Verificar la Corrección

### Test 1: KPI de Tareas

```
1. Ve a "Reportes"
2. Observa el KPI "Tareas Completadas"
3. Número debe coincidir con tareas reales en status "Completada"
4. ✅ Verifica en módulo "Tareas" → Columna "Completada"
```

### Test 2: Filtro por Departamento

```
1. Ve a "Reportes"
2. Selector de Departamento → Selecciona "Ventas"
3. KPI "Tareas Completadas" debe mostrar solo tareas de empleados de Ventas
4. Cambia a "IT"
5. ✅ Número debe cambiar reflejando tareas de IT
```

### Test 3: Gráfico de Estado

```
1. Ve a "Reportes"
2. Observa el gráfico circular "Estado de Tareas"
3. Porcentajes deben coincidir con:
   - Completadas: Tareas en "Completada"
   - En Progreso: Tareas en "En Progreso" o "Iniciada"
   - Pendientes: Tareas en "Pendiente"
4. ✅ Verifica en módulo "Tareas" → Columnas del tablero Kanban
```

---

## 💡 ¿Por Qué Pasó Esto?

### Confusión de Nomenclatura

En el código original:
- Se usaba `requests` como "proxy" para tareas (comentario en código)
- Esto funcionaba SOLO si no había una tabla `tasks` real
- Cuando se implementó la tabla `tasks`, no se actualizaron los reportes

### Comentario Original (Incorrecto)

```typescript
/**
 * Obtiene el estado de las tareas (usando requests como proxy)
 */
export async function getTaskStatus(companyId: string): Promise<TaskStatusData> {
  // Usaba requests...
}
```

### Comentario Corregido

```typescript
/**
 * Obtiene el estado de las tareas
 */
export async function getTaskStatus(companyId: string): Promise<TaskStatusData> {
  // Ahora usa tasks...
}
```

---

## 🔍 Otros Usos Correctos de `requests`

**NOTA:** La tabla `requests` se usa correctamente en otros lugares para **permisos/solicitudes**:

### KPI: "Incidencias Pendientes" ✅

```typescript
// CORRECTO: Este KPI sí debe usar requests (permisos pendientes)
const { data: currentPending } = await supabase
  .from('requests')  // ← CORRECTO (permisos/solicitudes)
  .select('id, employee_id')
  .eq('company_id', companyId)
  .in('employee_id', employeeIds)
  .eq('status', 'pending')
```

Esto está **correcto** porque:
- "Incidencias Pendientes" = Permisos/Solicitudes pendientes
- No se refiere a tareas, sino a permisos de ausencia, vacaciones, etc.
- El nombre KPI podría ser más claro, pero el código es correcto

---

## 📁 Archivos Modificados

### `src/api/dashboard.ts`

**Cambios en `getAnalyticsKPIs()`:**
- ✅ Línea ~415: `from('requests')` → `from('tasks')`
- ✅ Línea ~419: `in('employee_id', ...)` → `in('assigned_to_employee_id', ...)`
- ✅ Línea ~420: `eq('status', 'approved')` → `eq('status', 'Completada')`
- ✅ Línea ~421: `gte('resolved_at', ...)` → `gte('completed_at', ...)`
- ✅ Similar para mes anterior

**Cambios en `getTaskStatus()`:**
- ✅ Línea ~534: `from('requests')` → `from('tasks')`
- ✅ Línea ~539: `r.status === 'approved'` → `t.status === 'Completada'`
- ✅ Línea ~540: Nueva lógica para `En Progreso` e `Iniciada`
- ✅ Línea ~541: `r.status === 'pending'` → `t.status === 'Pendiente'`
- ✅ Eliminado filtro de `rejected` (no existe en tareas)

**Líneas modificadas:** ~30 líneas

---

## 🆘 Solución de Problemas

### "Aún muestra 1 tarea"

**Causa:** Caché del navegador o no hay tareas completadas

**Solución:**
```
1. Refresca la página (F5 o Ctrl+R)
2. Verifica en módulo "Tareas" cuántas hay en "Completada"
3. Si hay 0 tareas completadas, el KPI mostrará 0
4. ✅ Crea una tarea y márcala como completada
```

### "El filtro por departamento no funciona"

**Causa:** Tareas no tienen empleado asignado o empleados sin departamento

**Solución:**
```
1. Ve a "Tareas"
2. Verifica que las tareas tengan un empleado asignado
3. Ve a "Personal"
4. Verifica que los empleados tengan departamento asignado
5. ✅ Ahora el filtro debería funcionar
```

### "El gráfico está vacío"

**Causa:** No hay tareas en el sistema

**Solución:**
```
1. Ve a "Tareas" → "+ Nueva Tarea"
2. Crea al menos 3 tareas:
   - 1 en estado "Pendiente"
   - 1 en estado "En Progreso"
   - 1 en estado "Completada"
3. Ve a "Reportes"
4. ✅ El gráfico ahora muestra datos
```

---

## ✅ Checklist de Verificación

- [x] `getAnalyticsKPIs()` usa tabla `tasks`
- [x] Filtro por `assigned_to_employee_id` (no `employee_id`)
- [x] Status correcto: `Completada` (no `approved`)
- [x] Campo fecha: `completed_at` (no `resolved_at`)
- [x] `getTaskStatus()` usa tabla `tasks`
- [x] Estados correctos: Completada, En Progreso, Pendiente
- [x] `requests` se sigue usando correctamente para "Incidencias Pendientes"
- [x] Sin errores de linter

---

## 🎯 Resumen

**Problema:**
Los reportes mostraban datos de permisos en lugar de tareas reales

**Causa:**
- Confusión entre tabla `tasks` (tareas) y `requests` (permisos)
- Código original usaba `requests` como "proxy"
- No se actualizó cuando se implementó tabla `tasks`

**Solución:**
- KPI "Tareas Completadas": Ahora usa tabla `tasks`
- Gráfico "Estado de Tareas": Ahora usa tabla `tasks`
- Estados actualizados: Completada, En Progreso, Pendiente
- Campos actualizados: assigned_to_employee_id, completed_at

**Resultado:**
- ✅ KPI muestra tareas reales completadas
- ✅ Filtro por departamento funciona correctamente
- ✅ Gráfico refleja estado real de las tareas
- ✅ Datos precisos y actualizados

**Impacto:** Crítico - Reportes ahora reflejan datos reales de tareas 📊🚀
