# 🚀 Guía Rápida: Archivos de Avance en Tareas

## ⚡ Resumen en 10 Segundos

✅ **Los empleados pueden subir archivos para mostrar avances en sus tareas**

---

## 🎯 Setup Rápido (2 minutos)

### 1. Ejecutar Script SQL

```
1. Ve a Supabase Dashboard → SQL Editor
2. Ejecuta: create-task-attachments.sql
3. ✅ Tabla creada
```

### 2. Probar en la App

```
1. Ve a "Tareas"
2. Cambia una tarea a "En Progreso"
3. Clic en el icono de clip 📎
4. Sube un archivo
5. ✅ Funciona
```

---

## 🧪 Cómo Usar

### Subir Archivo

```
1. Tareas → Tarea "En Progreso"
2. Clic en 📎 (aparece badge si hay archivos)
3. Escribe comentario: "Primer avance completado"
4. Clic en "Subir Archivo de Avance"
5. Selecciona archivo (PDF, DOC, imagen, etc.)
6. ✅ Archivo aparece en la lista
```

### Ver Archivos

```
1. Clic en 📎 en cualquier tarea
2. ✅ Lista de todos los archivos subidos
3. ✅ Información: nombre, tamaño, autor, comentario
```

### Descargar Archivo

```
1. Abre lista de archivos (📎)
2. Clic en icono de descarga [↓]
3. ✅ Archivo se descarga
```

### Eliminar Archivo

```
1. Abre lista de archivos (📎)
2. Clic en icono de papelera [🗑]
3. Confirma eliminación
4. ✅ Archivo eliminado
```

---

## 📋 Formatos Soportados

✅ PDF, DOC, DOCX
✅ JPG, JPEG, PNG
✅ XLS, XLSX

**Tamaño máximo:** 10MB

---

## 🔒 Permisos

| Acción | Empleado Asignado | Admin/Manager |
|--------|-------------------|---------------|
| Subir archivo | ✅ (solo en progreso) | ❌ (solo ven) |
| Ver archivos | ✅ (solo en progreso) | ✅ (siempre) |
| Descargar | ✅ | ✅ |
| Eliminar archivos | ❌ | ✅ |
| Editar tarea | ❌ | ✅ |

---

## ⚠️ Importante

- El botón 📎 solo aparece en tareas "En Progreso" o "Iniciada"
- El comentario es opcional pero recomendado
- Los archivos se guardan permanentemente
- Se recomienda usar nombres descriptivos

---

## ✅ Checklist

- [ ] Script SQL ejecutado en Supabase
- [ ] Tareas cambiadas a "En Progreso"
- [ ] Botón 📎 visible en tarjetas
- [ ] Archivos se suben correctamente
- [ ] Archivos se descargan correctamente

---

## 🎯 Resultado

✅ **Sistema de avances completo y funcional**
✅ **Evidencia documentada del progreso**
✅ **Mejor comunicación empleado-manager**

🎉 **¡Lista para usar!**
