# Permisos de Tareas Actualizados

## ✅ Cambios Implementados

Se ajustaron los permisos del sistema de tareas para mayor control y seguridad.

---

## 🎯 Cambios Principales

### 1. **Empleados NO pueden editar tareas**

Antes:
- ❌ Los empleados podían editar y eliminar tareas

Ahora:
- ✅ Solo los administradores pueden editar tareas
- ✅ Los empleados solo pueden cambiar el estado de sus tareas asignadas
- ✅ El botón de menú (⋮) solo aparece para administradores

### 2. **Solo el empleado asignado puede subir archivos**

Antes:
- ❌ Los administradores también podían subir archivos

Ahora:
- ✅ Solo el empleado asignado a la tarea puede subir archivos
- ✅ Los administradores solo pueden VER y DESCARGAR archivos
- ✅ Los administradores pueden ELIMINAR archivos si es necesario

### 3. **Administradores ven archivos en cualquier estado**

Antes:
- ❌ Los archivos solo se mostraban en tareas "En Progreso" o "Iniciada"

Ahora:
- ✅ Los administradores ven archivos en CUALQUIER estado de la tarea
- ✅ Los empleados solo ven archivos cuando la tarea está activa

---

## 📊 Matriz de Permisos

### Editar/Eliminar Tareas

| Rol | Puede editar | Puede eliminar |
|-----|--------------|----------------|
| **SuperAdmin** | ✅ Sí | ✅ Sí |
| **AdminRRHH** | ✅ Sí | ✅ Sí |
| **Manager** | ✅ Sí | ✅ Sí |
| **Empleado** | ❌ No | ❌ No |

### Archivos de Avance

| Acción | Empleado Asignado | Admin/Manager | Otro Empleado |
|--------|-------------------|---------------|---------------|
| **Ver archivos** | Solo en progreso | Siempre | Solo en progreso |
| **Subir archivos** | Sí (en progreso) | No | No |
| **Descargar archivos** | Sí | Sí | Sí |
| **Eliminar archivos** | No | Sí | No |

### Cambiar Estado de Tarea

| Rol | Puede cambiar estado |
|-----|---------------------|
| **SuperAdmin** | ✅ Sí |
| **AdminRRHH** | ✅ Sí |
| **Manager** | ✅ Sí |
| **Empleado asignado** | ✅ Sí |
| **Empleado NO asignado** | ❌ No |

---

## 🎨 Cambios en la Interfaz

### Para Empleados

```
┌────────────────────────────────┐
│ 🔴 Alta              [NO HAY ⋮] │ ← Sin menú de opciones
│                                 │
│ Implementar Login               │
│ Crear componente...             │
│                                 │
│ 👤 Juan Pérez (yo)              │
│ 📅 Límite: 25 ene               │
│                                 │
│ [Estado: En Progreso ▼]  [📎 2] │ ← Puede subir archivos
└────────────────────────────────┘
```

### Para Administradores

```
┌────────────────────────────────┐
│ 🔴 Alta                    [⋮]  │ ← Menú de editar/eliminar
│                                 │
│ Implementar Login               │
│ Crear componente...             │
│                                 │
│ 👤 Juan Pérez                   │
│ 📅 Límite: 25 ene               │
│                                 │
│ [Estado: Completada ▼]    [📎 2] │ ← Puede ver archivos siempre
└────────────────────────────────┘
```

---

## 🔄 Flujos de Trabajo

### Flujo: Empleado Sube Avance

```
1. Empleado tiene tarea asignada
2. Cambia estado a "En Progreso"
3. Clic en botón 📎
4. Sube archivo con comentario: "Primera versión"
5. ✅ Archivo visible para todos
6. ❌ NO puede editar la tarea (título, descripción, etc.)
```

### Flujo: Administrador Revisa Avances

```
1. Admin ve todas las tareas
2. Abre tarea (cualquier estado)
3. Clic en botón 📎
4. ✅ Ve todos los archivos subidos por el empleado
5. ✅ Puede descargar archivos
6. ✅ Puede eliminar archivos si es necesario
7. ❌ NO puede subir archivos nuevos
8. ✅ Puede editar la tarea si es necesario
```

---

## 💡 Razones de los Cambios

### 1. **¿Por qué los empleados no pueden editar tareas?**

- **Control**: Los administradores mantienen el control sobre la planificación
- **Integridad**: Evita que se cambien requisitos o plazos sin autorización
- **Claridad**: El empleado se enfoca en ejecutar, no en modificar

### 2. **¿Por qué solo el empleado asignado sube archivos?**

- **Responsabilidad**: El avance debe venir del empleado responsable
- **Trazabilidad**: Se identifica claramente quién hizo cada avance
- **Autenticidad**: Los administradores solo supervisan, no crean avances

### 3. **¿Por qué los administradores ven archivos siempre?**

- **Supervisión**: Pueden revisar avances históricos
- **Auditoría**: Acceso completo a evidencias de trabajo
- **Gestión**: Pueden descargar documentación necesaria

---

## 🧪 Cómo Probar

### Test 1: Empleado NO puede editar

```
1. Inicia sesión como empleado
2. Ve a "Tareas"
3. ✅ Verifica que NO aparece el menú (⋮) en las tarjetas
4. ✅ Solo puedes cambiar el estado
```

### Test 2: Empleado sube archivo

```
1. Inicia sesión como empleado
2. Abre tu tarea asignada
3. Cambia estado a "En Progreso"
4. Clic en 📎
5. Sube un archivo PDF
6. ✅ Archivo aparece en la lista
```

### Test 3: Admin ve archivos siempre

```
1. Inicia sesión como admin
2. Ve a "Tareas"
3. Abre cualquier tarea (incluso "Completada")
4. Clic en 📎
5. ✅ Ves todos los archivos subidos
6. ✅ Puedes descargar
7. ❌ NO aparece botón "Subir Archivo"
```

### Test 4: Admin edita tarea

```
1. Inicia sesión como admin
2. Ve a "Tareas"
3. Clic en menú (⋮) en cualquier tarea
4. ✅ Aparecen opciones "Editar" y "Eliminar"
5. Clic en "Editar"
6. ✅ Puedes modificar la tarea
```

---

## 📁 Archivos Modificados

1. **`src/components/tasks/TaskCard.tsx`**
   - Agregados permisos por rol
   - Menú de opciones solo para administradores
   - Botón de archivos visible según rol y estado
   - Botón de subir archivo solo para empleado asignado
   - Botón de eliminar archivo solo para administradores

2. **`ARCHIVOS-AVANCE-TAREAS.md`**
   - Actualizada tabla de permisos
   - Agregada sección "¿Quién puede editar tareas?"

3. **`GUIA-RAPIDA-ARCHIVOS-TAREAS.md`**
   - Actualizada tabla de permisos
   - Aclarado comportamiento por rol

---

## ✅ Resumen

### Antes

- ❌ Empleados podían editar tareas
- ❌ Administradores podían subir archivos
- ❌ Archivos solo visibles en tareas en progreso

### Ahora

- ✅ Solo administradores editan tareas
- ✅ Solo empleado asignado sube archivos
- ✅ Administradores ven archivos siempre
- ✅ Control de permisos robusto
- ✅ Roles claros y separados

---

## 🎯 Resultado

**Control mejorado:**
- Administradores gestionan tareas
- Empleados ejecutan y reportan avances
- Supervisión completa de archivos
- Permisos claros por rol

**Beneficios:**
- ✅ Mayor seguridad
- ✅ Roles bien definidos
- ✅ Trazabilidad completa
- ✅ Mejor control administrativo

**Impacto:** Alto - Sistema de permisos robusto y claro 🚀
