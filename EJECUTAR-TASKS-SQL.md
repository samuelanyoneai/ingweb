# 🚀 Guía Rápida: Ejecutar Script de Tareas

## ⚠️ Problema Actual

Si ves este error al crear una tarea:
```
Error al guardar tarea: relation "tasks" does not exist
```

Significa que **la tabla `tasks` no existe** en tu base de datos.

## ✅ Solución (3 minutos)

### Opción 1: Desde Supabase Dashboard (Recomendado)

1. **Ve al Dashboard de Supabase**
   - Abre: https://supabase.com/dashboard
   - Selecciona tu proyecto

2. **Abre el SQL Editor**
   - En el menú lateral izquierdo, haz clic en **"SQL Editor"**
   - O ve directamente a: `https://supabase.com/dashboard/project/[tu-proyecto-id]/sql`

3. **Ejecuta el Script**
   - Crea una nueva consulta ("New Query")
   - Copia TODO el contenido del archivo `create-tasks-table.sql`
   - Pégalo en el editor
   - Haz clic en **"Run"** o presiona `Ctrl + Enter`

4. **Verifica la Instalación**
   - Deberías ver el mensaje: ✅ "Tabla tasks creada exitosamente"
   - Para confirmar, ejecuta:
   ```sql
   SELECT * FROM tasks LIMIT 1;
   ```

### Opción 2: Desde la Terminal (Avanzado)

Si tienes acceso directo a PostgreSQL:

```bash
# Obtén tu connection string de Supabase:
# Settings > Database > Connection string > URI

psql "tu-connection-string-aqui" -f create-tasks-table.sql
```

## 🔍 Verificar que Funcionó

Ejecuta estos comandos en el SQL Editor para verificar:

```sql
-- 1. Ver estructura de la tabla
\d tasks

-- 2. Verificar políticas RLS
SELECT * FROM pg_policies WHERE tablename = 'tasks';

-- 3. Verificar que RLS está habilitado
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'tasks';
```

Deberías ver:
- ✅ La tabla `tasks` con todas sus columnas
- ✅ Varias políticas (tasks_superadmin_all, tasks_company_isolation, etc.)
- ✅ `rowsecurity = true`

## 🎯 Probar el Sistema

1. **Refresca tu aplicación** en el navegador
2. **Ve a la página de Tareas**
3. **Crea una nueva tarea:**
   - Título: "Tarea de prueba"
   - Asignar a un empleado
   - Fecha límite
   - Prioridad
4. **Guarda** y verifica que aparece en el tablero

## ❓ Solución de Problemas

### Error: "permission denied for table tasks"

**Causa:** RLS está bloqueando el acceso

**Solución:**
```sql
-- Verifica tu rol actual
SELECT current_user;

-- Si eres SuperAdmin, verifica que la política funciona
SELECT * FROM user_roles ur
JOIN roles r ON ur.role_id = r.id
WHERE ur.user_id = auth.uid();
```

### Error: "function uuid_generate_v4() does not exist"

**Causa:** Extensión uuid-ossp no está habilitada

**Solución:**
```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
```

### Error: "relation 'companies' does not exist"

**Causa:** Faltan tablas base

**Solución:** Ejecuta primero los scripts de configuración base:
```bash
1. multi-tenant-setup.sql
2. enable-rls-multi-tenant.sql
3. create-tasks-table.sql (este)
```

### Las tareas no aparecen para el empleado

**Verificación:**
```sql
-- Ver todas las tareas (como SuperAdmin)
SELECT id, title, assignee_name, company_id FROM tasks;

-- Ver tareas de tu empresa
SELECT t.* FROM tasks t
JOIN employees e ON t.company_id = e.company_id
WHERE e.user_id = auth.uid();
```

## 📊 Estructura de la Tabla

La tabla `tasks` incluye:

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | UUID | Identificador único |
| company_id | UUID | Empresa (multi-tenant) |
| title | TEXT | Título de la tarea |
| description | TEXT | Descripción detallada |
| assigned_to_employee_id | UUID | ID del empleado |
| assignee_name | TEXT | Nombre del empleado |
| status | TEXT | Pendiente, Iniciada, En Progreso, Completada, Cancelada |
| priority | TEXT | Alta, Media, Baja |
| due_date | DATE | Fecha de entrega |
| estimated_hours | DECIMAL | Horas estimadas |
| actual_hours | DECIMAL | Horas reales |
| created_at | TIMESTAMPTZ | Fecha de creación |
| updated_at | TIMESTAMPTZ | Última actualización |
| completed_at | TIMESTAMPTZ | Fecha de completado |

## 🔒 Seguridad Multi-Tenant

El sistema asegura que:
- ✅ Cada empresa solo ve sus propias tareas
- ✅ Los empleados solo aparecen de la misma empresa
- ✅ SuperAdmin puede ver todas las tareas
- ✅ Las políticas RLS aplican automáticamente

## 📝 Notas Importantes

1. **Solo necesitas ejecutar el script UNA VEZ**
2. **El script es idempotente** - Si lo ejecutas dos veces, no rompe nada
3. **Todos los usuarios de la misma empresa verán las mismas tareas**
4. **Las tareas antiguas en localStorage NO se migran** automáticamente

## 🎉 ¡Listo!

Una vez ejecutado el script, el sistema de tareas debería funcionar correctamente:

- ✅ Crear tareas
- ✅ Asignar a empleados
- ✅ Cambiar estados (Kanban)
- ✅ Ver solo tareas de tu empresa
- ✅ Filtrado por empleado para roles de Empleado

---

**¿Necesitas ayuda?** Revisa los logs de la consola del navegador para ver mensajes detallados de error.

