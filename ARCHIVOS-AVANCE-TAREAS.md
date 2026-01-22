# Sistema de Archivos de Avance en Tareas

## ✅ Implementado

Los empleados ahora pueden **subir archivos de avance** cuando trabajan en sus tareas. Los archivos se almacenan en Supabase Storage y se asocian a cada tarea.

---

## 🎯 Características Implementadas

### 1. **Subir Archivos de Avance**

- ✅ Solo disponible para tareas "En Progreso" o "Iniciada"
- ✅ El empleado asignado puede subir archivos
- ✅ Los administradores también pueden subir archivos
- ✅ Comentario opcional para cada archivo
- ✅ Validación de tamaño (máximo 10MB)
- ✅ Múltiples formatos soportados

### 2. **Visualización de Archivos**

- ✅ Contador de archivos en el botón (badge)
- ✅ Lista de todos los archivos subidos
- ✅ Información del archivo (nombre, tamaño, autor)
- ✅ Comentarios asociados a cada archivo
- ✅ Botones de descargar y eliminar

### 3. **Gestión de Archivos**

- ✅ Descargar archivos
- ✅ Eliminar archivos propios
- ✅ Ver historial completo de avances
- ✅ Archivos organizados por fecha (más recientes primero)

---

## 🧪 Cómo Usar

### Paso 1: Preparar Base de Datos

```sql
1. Ve a Supabase Dashboard
2. Abre SQL Editor
3. Ejecuta el script: create-task-attachments.sql
4. ✅ Verifica que la tabla se creó correctamente
```

### Paso 2: Subir Archivo de Avance

```
1. Ve a "Tareas"
2. Busca una tarea "En Progreso" o "Iniciada"
3. Clic en el icono de clip 📎
4. (Opcional) Escribe un comentario sobre el avance
5. Clic en "Subir Archivo de Avance"
6. Selecciona un archivo (PDF, DOC, imagen, etc.)
7. ✅ El archivo se sube y aparece en la lista
```

### Paso 3: Ver Archivos

```
1. Clic en el icono de clip 📎 en cualquier tarea
2. ✅ Se muestra la lista de archivos
3. ✅ Puedes descargar o eliminar archivos
4. Clic en X para cerrar la sección
```

---

## 🎨 Interfaz de Usuario

### Botón de Archivos

```
┌─────────────────────────┐
│ [Estado ▼]  [📎 3]      │ ← Badge muestra cantidad de archivos
└─────────────────────────┘
```

### Sección Expandida

```
┌──────────────────────────────────────────┐
│ 📎 Archivos de Avance (3)              X │
├──────────────────────────────────────────┤
│ 📄 reporte_avance.pdf                    │
│    Juan Pérez • 2.3 MB              [↓][🗑]│
│    "Primer avance completado"            │
├──────────────────────────────────────────┤
│ 📄 imagen_proceso.jpg                    │
│    Juan Pérez • 450 KB              [↓][🗑]│
├──────────────────────────────────────────┤
│ [Comentario sobre el avance...]          │
│ [📤 Subir Archivo de Avance]             │
│ PDF, DOC, JPG, PNG, XLS (máx 10MB)       │
└──────────────────────────────────────────┘
```

---

## 💡 Detalles Técnicos

### Tabla en Base de Datos

```sql
CREATE TABLE task_attachments (
    id UUID PRIMARY KEY,
    task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
    file_url TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_size INTEGER,
    file_type TEXT,
    uploaded_by_employee_id UUID REFERENCES employees(id),
    uploaded_by_name TEXT,
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Almacenamiento en Supabase Storage

**Bucket:** `employee-documents`
**Ruta:** `task-attachments/task-{taskId}-{timestamp}.{extension}`

**Ejemplo:**
```
task-attachments/task-abc123-1737500000000.pdf
```

### Funciones API

**1. Subir Archivo:**
```typescript
await uploadTaskAttachment(
  file: File,
  taskId: string,
  employeeId: string,
  employeeName: string,
  comment?: string
)
```

**2. Obtener Archivos:**
```typescript
const attachments = await getTaskAttachments(taskId)
```

**3. Eliminar Archivo:**
```typescript
await deleteTaskAttachment(attachmentId)
```

---

## 🔒 Permisos

### ¿Quién puede subir archivos?

| Rol | Puede subir |
|-----|-------------|
| **Empleado asignado (tarea en progreso)** | ✅ Sí |
| **SuperAdmin** | ❌ No (solo puede ver) |
| **AdminRRHH** | ❌ No (solo puede ver) |
| **Manager** | ❌ No (solo puede ver) |
| **Empleado NO asignado** | ❌ No |

### ¿Quién puede ver archivos?

| Rol | Cuándo puede ver |
|-----|------------------|
| **Administradores** | ✅ En cualquier estado de la tarea |
| **Empleado asignado** | ✅ Solo cuando la tarea está "En Progreso" o "Iniciada" |
| **Otros empleados** | ✅ Solo cuando la tarea está "En Progreso" o "Iniciada" |

### ¿Quién puede eliminar archivos?

| Rol | Puede eliminar |
|-----|----------------|
| **SuperAdmin** | ✅ Sí |
| **AdminRRHH** | ✅ Sí |
| **Manager** | ✅ Sí |
| **Empleados** | ❌ No |

### ¿Quién puede editar tareas?

| Rol | Puede editar |
|-----|--------------|
| **SuperAdmin** | ✅ Sí |
| **AdminRRHH** | ✅ Sí |
| **Manager** | ✅ Sí |
| **Empleados** | ❌ No (solo pueden cambiar el estado) |

---

## 📊 Formatos Soportados

| Tipo | Extensiones | Uso |
|------|-------------|-----|
| **Documentos** | .pdf, .doc, .docx | Reportes, informes |
| **Imágenes** | .jpg, .jpeg, .png | Fotos de avance, capturas |
| **Hojas de cálculo** | .xls, .xlsx | Datos, tablas |

**Tamaño máximo:** 10MB por archivo

---

## 🔄 Flujo Completo

```
Empleado cambia tarea a "En Progreso"
         ↓
Aparece botón de clip 📎
         ↓
Empleado clic en 📎
         ↓
Se expande sección de archivos
         ↓
Empleado escribe comentario (opcional)
         ↓
Empleado clic en "Subir Archivo"
         ↓
Selecciona archivo desde su PC
         ↓
Sistema valida tamaño y formato
         ↓
Archivo se sube a Supabase Storage
         ↓
Se crea registro en task_attachments
         ↓
✅ Archivo aparece en la lista
         ↓
Manager/Admin puede ver los avances
```

---

## 📁 Archivos Creados/Modificados

### Nuevos Archivos

1. **`create-task-attachments.sql`** - Script para crear tabla

### Archivos Modificados

1. **`src/api/tasks.ts`**
   - Agregado tipo `TaskAttachment`
   - Agregada función `uploadTaskAttachment()`
   - Agregada función `getTaskAttachments()`
   - Agregada función `deleteTaskAttachment()`

2. **`src/components/tasks/TaskCard.tsx`**
   - Agregados estados para archivos
   - Agregada sección expandible de archivos
   - Agregado botón de clip con badge
   - Agregado formulario de subida
   - Agregada lista de archivos con acciones

---

## 🎨 Casos de Uso

### Caso 1: Desarrollador Sube Código

```
Tarea: "Implementar login"
Estado: En Progreso
         ↓
Empleado sube: "login_component.zip"
Comentario: "Primera versión del componente"
         ↓
✅ Manager puede revisar el código
```

### Caso 2: Diseñador Sube Mockups

```
Tarea: "Diseñar interfaz de usuario"
Estado: En Progreso
         ↓
Empleado sube: "mockup_v1.png"
Comentario: "Propuesta inicial de diseño"
         ↓
Empleado sube: "mockup_v2.png"
Comentario: "Versión con correcciones"
         ↓
✅ Manager ve el progreso visual
```

### Caso 3: Analista Sube Reportes

```
Tarea: "Análisis de ventas Q1"
Estado: En Progreso
         ↓
Empleado sube: "analisis_preliminar.pdf"
Comentario: "Datos recopilados, falta conclusiones"
         ↓
Empleado sube: "analisis_final.pdf"
Comentario: "Reporte completo con recomendaciones"
         ↓
✅ Manager revisa avances y da feedback
```

---

## 🆘 Solución de Problemas

### "No aparece el botón de clip 📎"

**Causa:** La tarea no está en estado "En Progreso" o "Iniciada"

**Solución:**
1. Cambia el estado de la tarea a "En Progreso"
2. El botón de clip aparecerá automáticamente

### "No puedo subir archivos"

**Causa 1:** No eres el empleado asignado a la tarea

**Solución:** Solo el empleado asignado o administradores pueden subir archivos

**Causa 2:** Archivo muy grande

**Solución:** El archivo debe ser menor a 10MB

### "Error al subir archivo"

**Causa:** La tabla `task_attachments` no existe

**Solución:**
1. Ve a Supabase Dashboard
2. Ejecuta `create-task-attachments.sql`
3. Intenta subir de nuevo

### "No aparecen los archivos subidos"

**Causa:** Error al cargar desde la base de datos

**Solución:**
1. Abre consola del navegador (F12)
2. Verifica si hay errores
3. Refresca la página
4. Vuelve a abrir la sección de archivos

---

## 📈 Mejoras Futuras (Opcional)

### 1. Notificaciones

```typescript
// Notificar al manager cuando se sube un archivo
"Juan Pérez subió un archivo en 'Implementar login'"
```

### 2. Vista Previa

```typescript
// Mostrar preview de imágenes y PDFs
<img src={att.file_url} className="preview" />
```

### 3. Historial de Versiones

```typescript
// Agrupar archivos relacionados
"reporte_v1.pdf"
"reporte_v2.pdf"
"reporte_final.pdf"
```

### 4. Comentarios en Archivos

```typescript
// Permitir conversaciones sobre archivos
Manager: "Falta agregar las conclusiones"
Empleado: "Listo, subí la versión actualizada"
```

---

## ✅ Checklist de Implementación

### Base de Datos
- [ ] Script `create-task-attachments.sql` ejecutado
- [ ] Tabla `task_attachments` creada
- [ ] Índices creados correctamente
- [ ] Foreign keys configuradas

### Storage
- [ ] Bucket `employee-documents` existe
- [ ] Permisos de lectura pública configurados
- [ ] Carpeta `task-attachments` creada automáticamente

### Frontend
- [x] Botón de clip visible en tareas en progreso
- [x] Sección de archivos expandible
- [x] Formulario de subida funcional
- [x] Lista de archivos con información
- [x] Botones de descargar y eliminar
- [x] Validaciones de tamaño y formato
- [x] Permisos según rol

---

## 🎯 Resumen

**Funcionalidad:**
Sistema completo de gestión de archivos de avance para tareas

**Beneficios:**
- ✅ Seguimiento visual del progreso
- ✅ Evidencia documentada de avances
- ✅ Comunicación clara entre empleado y manager
- ✅ Historial de archivos por tarea
- ✅ Descarga y eliminación de archivos

**Impacto:**
- **Empleados**: Pueden demostrar su progreso con evidencia
- **Managers**: Pueden revisar avances sin solicitar actualizaciones
- **Organización**: Mejor trazabilidad y documentación del trabajo

**Tiempo de implementación:** ~30 minutos
**Resultado:** Alto - Mejora significativa en gestión de tareas 🚀
