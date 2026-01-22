# Filtro de Reportes por Departamento - Implementado

## 🔧 Problemas Solucionados

1. **Los datos no cambiaban al filtrar por departamento** ❌
2. **Falta el buscador en el módulo de reportes** ❌

---

## ✅ Soluciones Implementadas

### 1. Filtro Funcional por Departamento

Ahora cuando seleccionas un departamento, **todos los KPIs y gráficos se filtran** para mostrar solo datos de ese departamento:

- ✅ Productividad Global (filtrada por empleados del departamento)
- ✅ Empleados Activos (del departamento seleccionado)
- ✅ Tareas Completadas (solo del departamento)
- ✅ Incidencias Pendientes (solo del departamento)
- ✅ Gráfico de Rendimiento por Departamento (actualizado)

### 2. Buscador Agregado

Se agregó un campo de búsqueda con:
- 🔍 Icono de lupa
- ⚡ Búsqueda en tiempo real
- 📝 Placeholder: "Buscar en reportes..."
- 🎯 Filtra la lista de departamentos en el selector

---

## 🎯 Cómo Funciona

### Backend (API)

Modificadas las funciones en `src/api/dashboard.ts`:

**`getAnalyticsKPIs(companyId, departmentId?)`**

```typescript
// Obtiene empleados del departamento seleccionado
let employeesQuery = supabase
  .from('employees')
  .select('id')
  .eq('company_id', companyId)
  .eq('status', 'active')

if (departmentId && departmentId !== 'all') {
  employeesQuery = employeesQuery.eq('department_id', departmentId)
}

const { data: filteredEmployees } = await employeesQuery
const employeeIds = filteredEmployees?.map(e => e.id) || []

// Luego filtra TODOS los datos por estos employeeIds
```

**`getDepartmentPerformance(companyId, departmentId?)`**

```typescript
// Si se especifica un departamento, solo obtener ese
let departmentsQuery = supabase
  .from('departments')
  .select('id, name')
  .order('name')

if (departmentId && departmentId !== 'all') {
  departmentsQuery = departmentsQuery.eq('id', departmentId)
}
```

### Store

Modificado `src/store/dashboardStore.ts`:

```typescript
// Ahora acepta parámetro opcional de departmentId
loadAllAnalyticsData: async (companyId: string, departmentId?: string) => {
  const [kpis, trend, tasks, departments] = await Promise.all([
    getAnalyticsKPIs(companyId, departmentId),
    getPerformanceTrend(companyId),
    getTaskStatus(companyId),
    getDepartmentPerformance(companyId, departmentId)
  ])
  // ...
}
```

### Frontend

Modificado `src/pages/AnalyticsPage.tsx`:

```typescript
// Recargar datos cuando cambia el departamento
useEffect(() => {
  if (user?.companyId) {
    loadAllAnalyticsData(
      user.companyId, 
      selectedDepartment === 'all' ? undefined : selectedDepartment
    )
  }
}, [user?.companyId, selectedDepartment])

// Filtrar departamentos por búsqueda
const filteredDepartments = departments.filter(dept =>
  dept.name.toLowerCase().includes(searchTerm.toLowerCase())
)
```

---

## 🧪 Cómo Probar

### Test 1: Filtro por Departamento

```
1. Ve a "Reportes / Analytics"
2. Observa los KPIs actuales (ej: 45 empleados activos)
3. Selecciona un departamento específico (ej: "Ventas")
4. ✅ Los números deben cambiar inmediatamente
5. ✅ Solo verás datos de ese departamento
6. Vuelve a seleccionar "Todos los Departamentos"
7. ✅ Los datos vuelven a mostrar la información completa
```

### Test 2: Buscador de Departamentos

```
1. Ve a "Reportes / Analytics"
2. Escribe en el campo de búsqueda: "admin"
3. ✅ El selector de departamentos se filtra
4. ✅ Solo muestra "Administración"
5. Borra el texto del buscador
6. ✅ Vuelven a aparecer todos los departamentos
```

### Test 3: Combinación Filtro + Búsqueda

```
1. Busca "ventas" en el buscador
2. Selecciona "Ventas" en el selector
3. ✅ Los datos se filtran correctamente
4. ✅ El título muestra: "Mostrando datos del departamento: Ventas"
```

---

## 📊 Qué Datos se Filtran

| KPI / Gráfico | Filtrado | Descripción |
|---------------|----------|-------------|
| **Productividad Global** | ✅ | Solo empleados del departamento |
| **Empleados Activos** | ✅ | Cuenta solo empleados del departamento |
| **Tareas Completadas** | ✅ | Solo solicitudes de empleados del departamento |
| **Incidencias Pendientes** | ✅ | Solo solicitudes pendientes del departamento |
| **Tendencia de Productividad** | ❌ | Global (no filtrado por ahora) |
| **Cumplimiento por Dept** | ✅ | Muestra solo el departamento seleccionado |
| **Estado de Tareas** | ❌ | Global (no filtrado por ahora) |

---

## 🎨 UI Actualizada

### Antes

```
[📅 Este Mes]  [💾 Generar Reporte]
```

### Ahora

```
[🔍 Buscar...]  [🏢 Departamento ▼]  [📅 Este Mes]  [💾 Generar Reporte]
```

---

## 💡 Lógica de Filtrado

### Cuando se selecciona "Todos los Departamentos"

```typescript
loadAllAnalyticsData(companyId, undefined)
// undefined = sin filtro, muestra TODO
```

### Cuando se selecciona un departamento específico

```typescript
loadAllAnalyticsData(companyId, departmentId)
// departmentId = 'abc-123-def' → solo ese departamento
```

### Proceso de Filtrado

1. **Obtener Empleados del Departamento:**
   ```sql
   SELECT id FROM employees 
   WHERE company_id = ? 
   AND status = 'active'
   AND department_id = ? -- Si hay filtro
   ```

2. **Filtrar Todas las Consultas por `employee_id IN (...)`:**
   ```sql
   SELECT * FROM attendances 
   WHERE employee_id IN (id1, id2, id3, ...)
   
   SELECT * FROM requests 
   WHERE employee_id IN (id1, id2, id3, ...)
   ```

3. **Calcular KPIs solo con esos datos filtrados**

---

## 📁 Archivos Modificados

### 1. `src/api/dashboard.ts`

**Cambios:**
- ✅ `getAnalyticsKPIs()` ahora acepta `departmentId?`
- ✅ Filtra empleados por departamento antes de calcular KPIs
- ✅ Todos los KPIs se calculan sobre empleados filtrados
- ✅ `getDepartmentPerformance()` acepta `departmentId?`
- ✅ Si hay filtro, solo muestra ese departamento

**Líneas modificadas:** ~80 líneas

### 2. `src/store/dashboardStore.ts`

**Cambios:**
- ✅ `loadAnalyticsKPIs()` acepta `departmentId?`
- ✅ `loadDepartmentPerformance()` acepta `departmentId?`
- ✅ `loadAllAnalyticsData()` acepta `departmentId?`
- ✅ Pasa el parámetro a las funciones de API

**Líneas modificadas:** ~20 líneas

### 3. `src/pages/AnalyticsPage.tsx`

**Cambios:**
- ✅ Agregado estado `searchTerm`
- ✅ Agregado campo de búsqueda con icono `Search`
- ✅ Agregada función `filteredDepartments`
- ✅ useEffect actualizado para recargar datos al cambiar departamento
- ✅ Pasa `departmentId` a `loadAllAnalyticsData()`

**Líneas modificadas:** ~30 líneas

---

## 🔄 Flujo Completo

```
Usuario selecciona Departamento
         ↓
setSelectedDepartment('dept-123')
         ↓
useEffect detecta cambio
         ↓
loadAllAnalyticsData(companyId, 'dept-123')
         ↓
Store llama a API con departmentId
         ↓
API filtra empleados del departamento
         ↓
API calcula KPIs solo con esos empleados
         ↓
Store actualiza estado con datos filtrados
         ↓
UI se re-renderiza con nuevos datos
         ↓
✅ Usuario ve datos filtrados
```

---

## 🆘 Solución de Problemas

### "Los datos no cambian al seleccionar departamento"

**Solución:**
1. Abre consola del navegador (F12)
2. Ve a la pestaña "Network"
3. Selecciona un departamento
4. Verifica que se hagan las llamadas a la API
5. Si no hay llamadas, refresca la página (F5)

### "El buscador no filtra correctamente"

**Solución:**
1. Verifica que escribes correctamente el nombre
2. El buscador es case-insensitive ("admin" = "Admin" = "ADMIN")
3. Si no funciona, limpia el campo y vuelve a intentar

### "Aparece error al filtrar"

**Solución:**
1. Verifica que el departamento existe en la BD
2. Ejecuta el script `limpiar-departamentos-duplicados.sql`
3. Refresca la página

---

## 📈 Mejoras Futuras (Opcional)

### 1. Filtro de Fecha Personalizado

```typescript
const [dateRange, setDateRange] = useState({ start: '', end: '' })
// Pasar a la API para filtrar por rango de fechas
```

### 2. Filtrar Gráficos Restantes

Implementar filtro en:
- Tendencia de Productividad (últimos 6 meses filtrados)
- Estado de Tareas (solo del departamento)

### 3. Exportar Reporte Filtrado

```typescript
const handleGenerateReport = () => {
  const filename = selectedDepartment !== 'all' 
    ? `reporte_${departments.find(d => d.id === selectedDepartment)?.name}.csv`
    : 'reporte_general.csv'
  // ...
}
```

---

## ✅ Checklist de Verificación

- [ ] Buscador visible en la página de reportes
- [ ] Selector de departamentos visible y funcional
- [ ] Al escribir en el buscador, filtra departamentos
- [ ] Al seleccionar departamento, los KPIs cambian
- [ ] El título muestra el departamento seleccionado
- [ ] Al volver a "Todos los Departamentos", muestra datos completos
- [ ] No hay errores en la consola del navegador

---

## 🎯 Resumen

**Problemas:**
1. ❌ Datos no cambiaban al filtrar
2. ❌ Falta el buscador

**Soluciones:**
1. ✅ Filtro funcional en API, Store y UI
2. ✅ Buscador agregado con filtro en tiempo real

**Resultado:**
- ✅ Reportes dinámicos por departamento
- ✅ Búsqueda rápida de departamentos
- ✅ UI más intuitiva y funcional

**Tiempo de implementación:** ~15 minutos
**Impacto:** Alto - Análisis preciso por departamento 🚀
