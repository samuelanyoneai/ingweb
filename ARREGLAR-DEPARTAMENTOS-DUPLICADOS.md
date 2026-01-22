# 🔧 Solución: Departamentos Duplicados

## 🚨 Problema Identificado

Aparecen múltiples entradas de "Administración" (y posiblemente otros departamentos) en el selector de departamentos.

**Causa:** El script de departamentos se ejecutó múltiples veces, creando duplicados en la base de datos.

---

## ✅ Solución Rápida (1 minuto)

### Paso 1: Ejecutar Script de Limpieza

1. Ve a **Supabase Dashboard**
2. Abre **SQL Editor**
3. Ejecuta el contenido completo de: `limpiar-departamentos-duplicados.sql`

```sql
-- Elimina automáticamente todos los duplicados
-- Mantiene solo UNA entrada de cada departamento
DELETE FROM departments
WHERE id IN (
    SELECT id
    FROM (
        SELECT 
            id,
            ROW_NUMBER() OVER (PARTITION BY name ORDER BY created_at) as rn
        FROM departments
    ) t
    WHERE rn > 1
);
```

### Paso 2: Verificar

Ejecuta este query para confirmar que no hay duplicados:

```sql
SELECT 
    name,
    COUNT(*) as cantidad
FROM departments
GROUP BY name
HAVING COUNT(*) > 1;
```

**Resultado esperado:** ✅ No devuelve ninguna fila (significa que no hay duplicados)

### Paso 3: Confirmar Total

```sql
SELECT COUNT(*) FROM departments;
```

**Resultado esperado:** ✅ 14 departamentos

---

## 📊 Antes vs Después

### Antes (Con duplicados)
```
Administración  → 8 entradas
Administración  → 8 entradas
...
Atención al Cliente → 1 entrada
Calidad → 1 entrada
...
Total: ~20+ entradas
```

### Después (Sin duplicados)
```
Administración → 1 entrada ✅
Atención al Cliente → 1 entrada ✅
Calidad → 1 entrada ✅
...
Total: 14 entradas ✅
```

---

## 🔍 Por Qué Pasó Esto

El script `agregar-departamentos.sql` usa:
```sql
ON CONFLICT (id) DO NOTHING
```

Esto **solo previene** duplicados si el `id` es el mismo. Si el script se ejecutó:
- Sin especificar IDs → Se generan nuevos IDs aleatorios
- Varias veces → Se crean múltiples entradas con diferentes IDs
- Con IDs diferentes → No se detecta el conflicto

---

## 🛡️ Prevenir Futuros Duplicados

### Opción 1: Constraint UNIQUE en name

```sql
-- Agregar constraint para prevenir duplicados
ALTER TABLE departments 
ADD CONSTRAINT departments_name_unique UNIQUE (name);
```

**Ventaja:** No se podrán crear departamentos con el mismo nombre
**Desventaja:** Si dos empresas diferentes quieren el mismo nombre, fallará

### Opción 2: Script Mejorado

Modifica el script para verificar si existe antes de insertar:

```sql
-- Solo insertar si NO existe
INSERT INTO departments (id, name, description)
SELECT '550e8400-e29b-41d4-a716-446655440201', 'Recursos Humanos', '...'
WHERE NOT EXISTS (
    SELECT 1 FROM departments WHERE name = 'Recursos Humanos'
);
```

---

## 🧪 Cómo Probar Que Está Arreglado

### Test 1: Crear Empleado

```
1. Ve a "Personal"
2. Clic "+ Agregar Empleado"
3. Abre selector "Departamento"
4. ✅ Deberías ver exactamente 14 opciones únicas
5. ✅ "Administración" aparece solo UNA vez
```

### Test 2: Editar Empleado

```
1. Ve a "Personal"
2. Edita cualquier empleado
3. Abre selector "Departamento"
4. ✅ Cada departamento aparece solo UNA vez
```

---

## 📋 Lista de los 14 Departamentos

Después de ejecutar el script, deberías tener exactamente estos 14:

1. Administración
2. Atención al Cliente
3. Calidad
4. Compras
5. Finanzas
6. Investigación y Desarrollo
7. Legal
8. Marketing
9. Operaciones
10. Producción
11. Recursos Humanos
12. Seguridad
13. Tecnología (si lo creaste antes)
14. Ventas

---

## 🆘 Si el Problema Persiste

### Problema: Aún veo duplicados después del script

**Solución 1 - Nuclear (Eliminar todos y recrear):**

```sql
-- ⚠️ CUIDADO: Esto elimina TODOS los departamentos
-- Solo hazlo si no tienes empleados asignados a departamentos

-- 1. Eliminar todos
DELETE FROM departments;

-- 2. Reinsertar los 14 correctos
-- (Copia el contenido de agregar-departamentos.sql)
```

**Solución 2 - Manual (Eliminar específicos):**

```sql
-- Ver todos con sus IDs
SELECT id, name FROM departments ORDER BY name, created_at;

-- Eliminar IDs específicos (los duplicados)
DELETE FROM departments WHERE id = 'ID_DEL_DUPLICADO_AQUI';
```

### Problema: Empleados tienen departamentos que ya no existen

```sql
-- Ver empleados con departamentos huérfanos
SELECT 
    e.first_name || ' ' || e.last_name as empleado,
    e.department_id
FROM employees e
LEFT JOIN departments d ON e.department_id = d.id
WHERE e.department_id IS NOT NULL 
AND d.id IS NULL;

-- Solución: Asignarles NULL o un departamento válido
UPDATE employees 
SET department_id = NULL 
WHERE department_id NOT IN (SELECT id FROM departments);
```

---

## ✅ Checklist Final

- [ ] Script `limpiar-departamentos-duplicados.sql` ejecutado
- [ ] Query de verificación no muestra duplicados
- [ ] Total de departamentos = 14
- [ ] Selector muestra cada departamento UNA sola vez
- [ ] Crear empleado funciona correctamente
- [ ] Editar empleado funciona correctamente

---

## 🎯 Resumen

**Problema:** Departamentos duplicados (especialmente "Administración")

**Causa:** Script ejecutado múltiples veces

**Solución:** 
1. Ejecutar `limpiar-departamentos-duplicados.sql`
2. Verificar que hay exactamente 14 departamentos
3. Confirmar en la UI que no hay duplicados

**Tiempo:** ~1 minuto

**Resultado:** ✅ Departamentos únicos y funcionales
