# FIX: Validación de Tiempo Estimado en Tareas

## ✅ Problema Resuelto

El sistema permitía crear tareas con tiempo estimado de **0 horas**, lo cual no tiene sentido lógico. Ahora se requiere un mínimo de **0.5 horas** (30 minutos).

---

## 🎯 Problema Detectado

### Síntoma

```
1. Vas a "Tareas" → "+ Nueva Tarea"
2. Tiempo Estimado: 0 horas
3. ✅ Se permite guardar
4. ❌ No tiene sentido una tarea de 0 horas
```

### Causa Raíz

En el formulario de creación de tareas:
- El campo numérico tenía `min="0"` → Permitía 0
- No había validación en `handleSubmit` para verificar valores > 0
- El mensaje de ayuda no indicaba el mínimo permitido

---

## 🔧 Solución Implementada

### Validación en Dos Niveles

**1. Validación HTML5 (Browser)**

Cambio en el campo numérico:

```typescript
// ❌ Antes: Permitía 0
<input
  type="number"
  min="0"  // ← Permitía 0
  step="0.5"
  ...
/>

// ✅ Ahora: Mínimo 0.5
<input
  type="number"
  min="0.5"  // ← Mínimo 0.5 horas (30 minutos)
  step="0.5"
  ...
/>
```

**2. Validación JavaScript (handleSubmit)**

```typescript
// Validar que el tiempo estimado sea mayor a 0 si se proporciona
if (timeValue) {
  const numValue = parseFloat(timeValue)
  if (numValue <= 0) {
    alert('El tiempo estimado debe ser mayor a 0. Por favor ingresa un valor válido.')
    return
  }
}
```

**3. Mensaje de Ayuda Actualizado**

```typescript
// ❌ Antes
{!timeValue && 'Opcional: Tiempo estimado para completar la tarea'}

// ✅ Ahora
{(!timeValue || parseFloat(timeValue) <= 0) && 
  'Opcional: Tiempo estimado para completar la tarea (mínimo 0.5)'}
```

---

## 🎨 Nueva Experiencia

### Formulario de Creación de Tarea

```
┌────────────────────────────────────────┐
│ Nueva Tarea                          ✕ │
├────────────────────────────────────────┤
│ Título                                 │
│ [Revisar documentos]                   │
│                                        │
│ Tiempo Estimado                        │
│ ┌──────────────┬──────────────┐        │
│ │ [0.5]        │ [Horas ▼]    │        │
│ └──────────────┴──────────────┘        │
│ Opcional: ... (mínimo 0.5)             │
│                                        │
│        [Cancelar] [Crear Tarea]        │
└────────────────────────────────────────┘
```

---

## 🧪 Casos de Prueba

### ✅ Caso 1: Intentar Ingresar 0

```
1. Nueva Tarea
2. Tiempo: Intentar escribir "0"
3. ❌ El navegador no permite (min="0.5")
```

### ✅ Caso 2: Intentar Enviar con 0 (bypass)

```
1. Nueva Tarea
2. Tiempo: 0 (si se logra ingresar vía consola)
3. Click "Crear Tarea"
4. ❌ Alert: "El tiempo estimado debe ser mayor a 0..."
5. No se crea la tarea
```

### ✅ Caso 3: Valores Válidos

```
1. Nueva Tarea
2. Tiempo: 0.5 horas (30 minutos)
3. ✅ Se acepta
4. ✅ Vista previa: "≈ 0.5 horas"
5. ✅ Se crea correctamente
```

---

## 💡 Valores Mínimos Aceptados

| Tiempo Mínimo | Unidad | Equivalencia |
|---------------|--------|--------------|
| 0.5 | Horas | 30 minutos |
| 0.5 | Días | 12 horas (medio día) |

---

## 📊 Comparación: Antes vs Ahora

### Antes ❌

| Acción | Resultado |
|--------|-----------|
| Tiempo: 0 horas | ✅ Se permite |
| Tiempo: 0 días | ✅ Se permite |
| Mensaje de ayuda | "Opcional..." (sin mínimo) |

### Ahora ✅

| Acción | Resultado |
|--------|-----------|
| Tiempo: 0 horas | ❌ No se permite |
| Tiempo: 0 días | ❌ No se permite |
| Tiempo: 0.5 horas | ✅ Se permite (30 min) |
| Tiempo: 0.5 días | ✅ Se permite (12 horas) |
| Mensaje de ayuda | "Opcional... (mínimo 0.5)" |

---

## 🔧 Implementación Técnica

### Cambios en el Componente

**Archivo:** `src/components/tasks/CreateTaskModal.tsx`

**1. Campo de Input**

```typescript
<input
  type="number"
  value={timeValue}
  onChange={(e) => setTimeValue(e.target.value)}
  min="0.5"        // ← Cambio: de "0" a "0.5"
  step="0.5"
  placeholder="Ej: 2"
  className="..."
/>
```

**2. Validación en handleSubmit**

```typescript
const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault()
  
  // ... validación de fecha ...
  
  // Nueva validación de tiempo
  if (timeValue) {
    const numValue = parseFloat(timeValue)
    if (numValue <= 0) {
      alert('El tiempo estimado debe ser mayor a 0. Por favor ingresa un valor válido.')
      return
    }
  }
  
  // ... resto del código ...
}
```

**3. Mensaje de Ayuda**

```typescript
<p className="text-xs text-gray-500 mt-1">
  {timeValue && parseFloat(timeValue) > 0 && timeUnit === 'hours' && 
    `≈ ${timeValue} hora${parseFloat(timeValue) !== 1 ? 's' : ''}`}
  {timeValue && parseFloat(timeValue) > 0 && timeUnit === 'days' && 
    `≈ ${timeValue} día${parseFloat(timeValue) !== 1 ? 's' : ''}`}
  {(!timeValue || parseFloat(timeValue) <= 0) && 
    'Opcional: Tiempo estimado para completar la tarea (mínimo 0.5)'}
</p>
```

---

## 🛡️ Protección en Múltiples Capas

### Capa 1: HTML5 (Browser)

```html
<input type="number" min="0.5" step="0.5" />
```

✅ El navegador previene ingresar valores < 0.5

### Capa 2: JavaScript (Client)

```typescript
if (numValue <= 0) {
  alert('...')
  return
}
```

✅ JavaScript verifica antes de enviar

### Capa 3: Backend (API) - Recomendación

```typescript
// En el backend (API)
if (task.estHours && parseEstHours(task.estHours) <= 0) {
  throw new Error('Invalid estimated time')
}
```

⚠️ **Nota:** Actualmente solo hay validación en frontend (Capas 1 y 2)

---

## 📁 Archivos Modificados

### `src/components/tasks/CreateTaskModal.tsx`

**Cambios:**
- ✅ `min="0"` → `min="0.5"` en input numérico
- ✅ Validación en `handleSubmit` para verificar `timeValue > 0`
- ✅ Mensaje de ayuda actualizado con "(mínimo 0.5)"
- ✅ Vista previa solo se muestra si `parseFloat(timeValue) > 0`

**Líneas modificadas:** ~15 líneas

---

## 🆘 Solución de Problemas

### "No puedo ingresar 0.25 horas (15 minutos)"

**Causa:** El mínimo es 0.5 horas (30 minutos)

**Solución:**
```
Si tu tarea toma 15 minutos:
- Usa: 0.5 horas (30 minutos)
- Redondeando hacia arriba

O considera cambiar el step a 0.25 si necesitas más granularidad
```

### "El campo no acepta decimales"

**Causa:** Uso de teclado incorrecto o coma en lugar de punto

**Solución:**
```
✅ Correcto: 0.5 (punto decimal)
❌ Incorrecto: 0,5 (coma)
```

### "Quiero permitir tareas de 0 horas"

**Solución:**
```
No tiene sentido lógico una tarea de 0 horas.

Si no quieres especificar tiempo estimado:
1. Deja el campo vacío
2. El campo es opcional
3. No se guardará tiempo estimado
```

---

## ✅ Checklist de Verificación

- [x] Campo numérico con `min="0.5"`
- [x] Validación JavaScript para valores <= 0
- [x] Mensaje de alerta claro para el usuario
- [x] Mensaje de ayuda indica mínimo permitido
- [x] Vista previa solo para valores válidos
- [x] Campo sigue siendo opcional
- [x] Sin errores de linter

---

## 🎯 Resumen

**Problema:**
El sistema permitía crear tareas con tiempo estimado de 0 horas

**Causa:**
- Campo tenía `min="0"` permitiendo 0
- No había validación en JavaScript
- Mensaje de ayuda no indicaba mínimo

**Solución:**
- Cambio a `min="0.5"` (30 minutos mínimo)
- Validación JavaScript antes de enviar
- Mensaje actualizado: "mínimo 0.5"
- Alert claro si se intenta enviar valor <= 0

**Resultado:**
- ✅ No se permiten tareas de 0 horas
- ✅ Mínimo lógico: 30 minutos (0.5 horas)
- ✅ Validación en dos capas (HTML5 + JavaScript)
- ✅ Experiencia de usuario mejorada

**Impacto:** Lógica de negocio - Previene datos inválidos ✅
