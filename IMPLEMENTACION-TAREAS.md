# Implementación del Sistema de Tareas Multi-Tenant

## 🎯 Problema Solucionado

Se ha corregido el problema donde las tareas no aparecían para los empleados asignados. El sistema anterior usaba localStorage sin integración con la base de datos, lo que causaba:

- ❌ Las tareas no se guardaban en la base de datos
- ❌ No había filtrado por empresa (company_id)
- ❌ Los empleados no veían las tareas asignadas a ellos
- ❌ Las tareas se perdían al limpiar el navegador

## ✅ Solución Implementada

### 1. Base de Datos - Tabla de Tareas

Se creó la tabla `tasks` con soporte completo para multi-tenant:

**Archivo:** `create-tasks-table.sql`

```sql
CREATE TABLE tasks (
  id UUID PRIMARY KEY,
  company_id UUID NOT NULL,  -- Filtrado por empresa
  title TEXT NOT NULL,
  description TEXT,
  assigned_to_employee_id UUID,  -- ID del empleado
  assignee_name TEXT,            -- Nombre del empleado
  status TEXT,
  priority TEXT,
  due_date DATE,
  estimated_hours DECIMAL(5,2),
  actual_hours DECIMAL(5,2),
  created_by_user_id UUID,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);
```

**Características:**
- ✅ Row Level Security (RLS) habilitado
- ✅ Políticas para SuperAdmin y usuarios por empresa
- ✅ Índices para rendimiento óptimo
- ✅ Trigger para actualizar `updated_at` automáticamente

### 2. API de Tareas

**Archivo:** `src/api/tasks.ts`

Funciones implementadas:
- `getAllTasks(companyId)` - Obtener todas las tareas de una empresa
- `getTasksByEmployee(companyId, employeeId)` - Tareas de un empleado específico
- `createTask(companyId, taskData)` - Crear nueva tarea
- `updateTask(taskId, updates)` - Actualizar tarea
- `updateTaskStatus(taskId, status)` - Cambiar estado de tarea
- `deleteTask(taskId)` - Eliminar tarea
- `searchTasks(searchTerm, companyId)` - Buscar tareas
- `getTaskStats(companyId)` - Estadísticas de tareas

### 3. Store de Tareas Actualizado

**Archivo:** `src/store/tasksStore.ts`

Cambios principales:
- ✅ Conectado a la API de Supabase
- ✅ Manejo de estados de carga (`isLoading`)
- ✅ Manejo de errores
- ✅ Conversión automática entre formatos API ↔ UI
- ✅ Filtrado automático por `company_id`

### 4. Interfaz de Usuario

**Archivos actualizados:**
- `src/pages/TasksPage.tsx` - Carga tareas desde BD
- `src/components/tasks/CreateTaskModal.tsx` - Asigna empleados correctamente
- `src/store/profilesStore.ts` - Carga empleados filtrados por empresa

## 📋 Instrucciones de Implementación

### Paso 1: Ejecutar el Script SQL

```bash
# Conectar a tu base de datos Supabase y ejecutar:
psql -h [tu-host] -U postgres -d postgres -f create-tasks-table.sql
```

O desde el Dashboard de Supabase:
1. Ir a **SQL Editor**
2. Abrir el archivo `create-tasks-table.sql`
3. Ejecutar el script

### Paso 2: Verificar la Tabla

```sql
-- Verificar que la tabla existe
SELECT * FROM tasks LIMIT 1;

-- Verificar políticas RLS
SELECT * FROM pg_policies WHERE tablename = 'tasks';
```

### Paso 3: Probar el Sistema

1. **Iniciar sesión** con un usuario de una empresa
2. **Ir a la página de Tareas** (Tasks)
3. **Crear una nueva tarea:**
   - Click en "Nueva Tarea"
   - Llenar el formulario
   - Seleccionar un empleado de tu empresa
   - Guardar

4. **Verificar que la tarea aparece:**
   - La tarea debe aparecer en el tablero Kanban
   - El empleado asignado debe poder verla
   - Solo usuarios de la misma empresa pueden verla

## 🔒 Seguridad Multi-Tenant

El sistema implementa aislamiento completo entre empresas:

### Row Level Security (RLS)

```sql
-- SuperAdmin: ve todas las tareas
CREATE POLICY tasks_superadmin_all ON tasks
  FOR ALL TO authenticated
  USING (user_is_superadmin());

-- Usuarios normales: solo ven tareas de su empresa
CREATE POLICY tasks_company_isolation ON tasks
  FOR ALL TO authenticated
  USING (company_id = user_company_id());
```

### Flujo de Seguridad

1. Usuario inicia sesión → Se obtiene su `company_id`
2. Al crear tarea → Se asocia automáticamente a su empresa
3. Al listar tareas → Solo se muestran las de su empresa
4. Al asignar empleados → Solo aparecen empleados de su empresa

## 🎨 Características del Sistema

### Para Managers/Admins
- ✅ Crear y asignar tareas a empleados
- ✅ Ver todas las tareas de la empresa
- ✅ Actualizar estados y prioridades
- ✅ Eliminar tareas
- ✅ Ver estadísticas (pendientes, en progreso, completadas)

### Para Empleados
- ✅ Ver solo sus tareas asignadas
- ✅ Actualizar el estado de sus tareas
- ✅ Ver detalles y fechas de entrega
- ✅ Seguimiento de tiempo estimado vs real

### Tablero Kanban
- **Por Hacer** - Tareas pendientes
- **En Progreso** - Tareas iniciadas o en curso
- **Completado** - Tareas finalizadas

## 🔄 Flujo Completo

```mermaid
Usuario crea tarea
    ↓
Se selecciona empleado de la empresa
    ↓
Tarea se guarda en BD con company_id
    ↓
RLS filtra automáticamente
    ↓
Solo usuarios de la empresa la ven
    ↓
Empleado asignado puede trabajar en ella
```

## 📊 Estructura de Datos

### Task (Base de Datos)
```typescript
{
  id: string                    // UUID
  company_id: string            // UUID de la empresa
  title: string                 // Título de la tarea
  description: string           // Descripción detallada
  assigned_to_employee_id: string  // UUID del empleado
  assignee_name: string         // Nombre del empleado
  status: TaskStatus            // Estado actual
  priority: TaskPriority        // Prioridad
  due_date: string              // Fecha de entrega
  estimated_hours: number       // Horas estimadas
  actual_hours: number          // Horas reales
  created_at: string            // Fecha de creación
  updated_at: string            // Última actualización
  completed_at: string          // Fecha de completado
}
```

## 🐛 Solución de Problemas

### Problema: Las tareas no aparecen

**Solución:**
1. Verificar que el usuario tenga `company_id` asignado
2. Verificar que RLS esté habilitado: `ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;`
3. Verificar políticas: `SELECT * FROM pg_policies WHERE tablename = 'tasks';`

### Problema: No puedo asignar empleados

**Solución:**
1. Verificar que existan empleados en la empresa
2. Verificar que `profilesStore.loadEmployees()` se esté llamando
3. Verificar en consola del navegador si hay errores

### Problema: Error al crear tarea

**Solución:**
1. Verificar que `company_id` exista en la tabla `companies`
2. Verificar que el empleado asignado exista en `employees`
3. Revisar logs de Supabase para errores específicos

## 📝 Notas Importantes

1. **Las tareas antiguas en localStorage NO se migrarán automáticamente** a la base de datos. Son solo datos de prueba.

2. **Para migrar datos existentes**, crear un script de migración que lea desde localStorage y los inserte en la BD con el `company_id` correcto.

3. **El sistema ahora requiere conexión a la base de datos** - No funcionará sin acceso a Supabase.

4. **Los estados de tarea válidos son:**
   - Pendiente
   - Iniciada
   - En Progreso
   - Completada
   - Cancelada

5. **Las prioridades válidas son:**
   - Alta (rojo)
   - Media (naranja)
   - Baja (verde)

## ✅ Checklist de Verificación

- [ ] Script SQL ejecutado exitosamente
- [ ] Tabla `tasks` creada con RLS habilitado
- [ ] API de tareas funcionando (`src/api/tasks.ts`)
- [ ] Store actualizado para usar la API
- [ ] CreateTaskModal carga empleados de la empresa
- [ ] TasksPage carga tareas de la empresa
- [ ] Empleados pueden ver sus tareas asignadas
- [ ] Managers pueden crear y asignar tareas
- [ ] El drag & drop actualiza estados en la BD
- [ ] El aislamiento multi-tenant funciona correctamente

## 🚀 Próximos Pasos Recomendados

1. **Notificaciones:** Enviar email/notificación cuando se asigna una tarea
2. **Comentarios:** Agregar sistema de comentarios en tareas
3. **Archivos adjuntos:** Permitir adjuntar archivos a las tareas
4. **Etiquetas:** Sistema de etiquetas/tags para categorizar tareas
5. **Subtareas:** Dividir tareas grandes en subtareas
6. **Historial:** Registro de cambios en las tareas
7. **Reportes:** Informes de productividad por empleado
8. **Plantillas:** Plantillas de tareas recurrentes

---

**Implementado por:** Sistema de gestión PuntoPymes  
**Fecha:** 2025-01-07  
**Versión:** 1.0

