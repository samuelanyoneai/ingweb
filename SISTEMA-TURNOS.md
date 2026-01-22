# ✨ Sistema de Turnos Personalizados

## 🎯 Funcionalidad Implementada

Ahora cada empleado puede tener un **horario personalizado** y el sistema calculará automáticamente si llegó tarde basándose en **SU turno asignado**, no en un horario fijo.

---

## 💡 Casos de Uso

### Ejemplo 1: Empleada Embarazada
- **Turno asignado**: "Turno Embarazo"
- **Horario**: 11:00 AM - 5:00 PM (6 horas)
- **Tolerancia**: 15 minutos
- **Resultado**: 
  - ✅ Llega a las 11:10 AM → **A tiempo** (dentro de tolerancia)
  - ⚠️ Llega a las 11:20 AM → **Tarde**

### Ejemplo 2: Empleado con Turno Matutino
- **Turno asignado**: "Turno Matutino"
- **Horario**: 6:00 AM - 2:00 PM (8 horas)
- **Tolerancia**: 15 minutos
- **Resultado**:
  - ✅ Llega a las 6:10 AM → **A tiempo**
  - ⚠️ Llega a las 6:20 AM → **Tarde**

### Ejemplo 3: Empleado Estándar
- **Turno asignado**: "Turno Estándar"
- **Horario**: 8:00 AM - 5:00 PM (8 horas con 1 hora de almuerzo)
- **Tolerancia**: 15 minutos
- **Resultado**:
  - ✅ Llega a las 8:12 AM → **A tiempo**
  - ⚠️ Llega a las 8:20 AM → **Tarde**

---

## 📊 Turnos Creados en la Base de Datos

### 1. **Turno Estándar** 🔵
- **Horario**: 8:00 AM - 5:00 PM
- **Descanso**: 60 minutos (almuerzo)
- **Horas netas**: 8 horas
- **Color**: Azul (#3B82F6)

### 2. **Turno Embarazo** 💖
- **Horario**: 11:00 AM - 5:00 PM
- **Descanso**: 0 minutos
- **Horas netas**: 6 horas
- **Color**: Rosa (#EC4899)
- **Uso**: Empleadas embarazadas o con condiciones especiales

### 3. **Turno Matutino** 🌅
- **Horario**: 6:00 AM - 2:00 PM
- **Descanso**: 0 minutos
- **Horas netas**: 8 horas
- **Color**: Naranja (#F59E0B)

### 4. **Turno Vespertino** 🌆
- **Horario**: 2:00 PM - 10:00 PM
- **Descanso**: 0 minutos
- **Horas netas**: 8 horas
- **Color**: Púrpura (#8B5CF6)

### 5. **Medio Tiempo** ⏱️
- **Horario**: 9:00 AM - 1:00 PM
- **Descanso**: 0 minutos
- **Horas netas**: 4 horas
- **Color**: Verde (#10B981)

---

## 👥 Asignación de Turnos en el Script

| Empleado | Turno Asignado | Horario | Horas |
|----------|---------------|---------|-------|
| Admin | Turno Estándar | 08:00 - 17:00 | 8h |
| RRHH | Turno Estándar | 08:00 - 17:00 | 8h |
| Manager | Turno Estándar | 08:00 - 17:00 | 8h |
| **Juan** | Turno Estándar | 08:00 - 17:00 | 8h |
| **Samuel** | Turno Matutino | 06:00 - 14:00 | 8h |
| **Camilo** | Turno Embarazo | 11:00 - 17:00 | 6h |

---

## 🔧 Cómo Funciona

### 1. **Al Hacer Check-In**
```javascript
// El sistema:
1. Busca el turno asignado al empleado
2. Compara la hora de entrada con start_time del turno
3. Aplica tolerancia de 15 minutos
4. Marca como "Tarde" o "A tiempo"
```

### 2. **Cálculo de Puntualidad**
```javascript
// Ejemplo: Camilo con Turno Embarazo (11:00 AM)
Turno: 11:00 AM
Tolerancia: +15 minutos
Límite: 11:15 AM

Llega a las 11:10 AM → ✅ A tiempo
Llega a las 11:20 AM → ⚠️ Tarde
```

### 3. **Horas Esperadas**
```javascript
// El sistema calcula automáticamente:
Horas esperadas = (end_time - start_time) - break_duration

Turno Estándar:   (17:00 - 08:00) - 60 min = 8 horas
Turno Embarazo:   (17:00 - 11:00) - 0 min  = 6 horas
Turno Matutino:   (14:00 - 06:00) - 0 min  = 8 horas
Medio Tiempo:     (13:00 - 09:00) - 0 min  = 4 horas
```

---

## 📱 Interfaz de Usuario

### En la Página de Asistencia

**Card de Horario** (nuevo):
```
┌─────────────────────────────────┐
│ TU HORARIO ASIGNADO             │
│ Turno Embarazo                  │
│ 11:00 - 17:00    6 horas        │
└─────────────────────────────────┘
```

**Tabla de Historial** (nueva columna):
```
| Fecha | Entrada | Salida | Horas | Estado | Turno           | Nota |
|-------|---------|--------|-------|--------|-----------------|------|
| 14/01 | 11:05   | 17:00  | 5.92  | ✅ A tiempo | Turno Embarazo |      |
| 13/01 | 11:22   | 17:00  | 5.63  | ⚠️ Tarde    | Turno Embarazo |      |
```

---

## 🗄️ Tablas de Base de Datos Utilizadas

### **shifts** (nueva tabla usada)
```sql
- id (uuid)
- name (text)
- description (text)
- start_time (time)          ← Hora de inicio
- end_time (time)            ← Hora de fin
- break_duration (int)       ← Minutos de descanso
- color (text)               ← Color para UI
- is_active (boolean)
- created_at, updated_at
```

### **employee_shifts** (nueva tabla usada)
```sql
- id (uuid)
- employee_id (fk → employees)
- shift_id (fk → shifts)
- start_date (date)          ← Desde cuándo tiene este turno
- end_date (date)            ← Hasta cuándo (null = indefinido)
- is_current (boolean)       ← Si es el turno actual
```

---

## 📝 Archivos Creados/Modificados

### Nuevos Archivos:
1. `src/api/shifts.ts` - API completa de turnos
   - `getCurrentEmployeeShift()` - Obtener turno actual
   - `getAllShifts()` - Listar todos los turnos
   - `assignShiftToEmployee()` - Asignar turno a empleado
   - `isLateBasedOnShift()` - Calcular si llegó tarde
   - `calculateExpectedHours()` - Calcular horas esperadas

2. `SISTEMA-TURNOS.md` - Esta documentación

### Archivos Modificados:
3. `src/api/attendances.ts` - Integración con turnos
4. `src/pages/AttendancePage.tsx` - UI de horario asignado
5. `database-setup.sql` - Datos de turnos y asignaciones

---

## 🔄 Flujo de Trabajo

### Para Asignar un Turno a un Empleado:

```sql
-- Ejemplo: Asignar turno de embarazo a una empleada
INSERT INTO employee_shifts (employee_id, shift_id, start_date, is_current) 
VALUES 
  ('employee-uuid', 'turno-embarazo-uuid', '2025-01-15', true);
```

### Para Cambiar el Turno de un Empleado:

```sql
-- 1. Desactivar turno actual
UPDATE employee_shifts 
SET is_current = false 
WHERE employee_id = 'employee-uuid' AND is_current = true;

-- 2. Asignar nuevo turno
INSERT INTO employee_shifts (employee_id, shift_id, start_date, is_current) 
VALUES 
  ('employee-uuid', 'nuevo-turno-uuid', CURRENT_DATE, true);
```

---

## ✅ Beneficios

1. **Flexibilidad**: Cada empleado puede tener su propio horario
2. **Precisión**: La puntualidad se calcula según el turno real
3. **Justicia**: No se penaliza a quien tiene horario reducido legítimo
4. **Trazabilidad**: Historial de cambios de turno
5. **Escalable**: Fácil agregar nuevos tipos de turnos

---

## 🎨 Ejemplos Visuales

### Camilo (Turno Embarazo - 6 horas)
```
Horario: 11:00 - 17:00
Horas esperadas: 6h

✅ Llega 11:08 → "A tiempo"
✅ Trabaja 5.8h → Normal (horario reducido aprobado)
```

### Samuel (Turno Matutino - 8 horas)
```
Horario: 06:00 - 14:00
Horas esperadas: 8h

✅ Llega 06:05 → "A tiempo"
✅ Trabaja 8h → Completo
```

### Juan (Turno Estándar - 8 horas)
```
Horario: 08:00 - 17:00
Horas esperadas: 8h (con 1h almuerzo)

⚠️ Llega 08:20 → "Tarde"
✅ Trabaja 8.5h → Completo
```

---

## 🚀 Para Probar

1. **Ejecuta el script SQL actualizado** en Supabase
2. **Login con**:
   - `camilo@punto.com` → Verás "Turno Embarazo" (11:00-17:00)
   - `samuel@punto.com` → Verás "Turno Matutino" (06:00-14:00)
   - `juan@punto.com` → Verás "Turno Estándar" (08:00-17:00)

3. **Observa**:
   - El horario asignado se muestra en el card principal
   - Las horas esperadas cambian según el turno
   - La puntualidad se calcula según el turno individual

---

## 📊 Tablas Totales Utilizadas

Ahora el proyecto usa **10 tablas** (antes eran 8):

1. ✅ users
2. ✅ employees
3. ✅ roles
4. ✅ user_roles
5. ✅ departments
6. ✅ attendances
7. ✅ requests
8. ✅ request_types
9. ✅ **shifts** (NUEVA)
10. ✅ **employee_shifts** (NUEVA)

---

¡El sistema de turnos personalizados está completamente implementado! 🎉
