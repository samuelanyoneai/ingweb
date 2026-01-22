# 🚀 CONFIGURACIÓN MULTI-TENANT - GUÍA COMPLETA

## ⚠️ IMPORTANTE: Sigue estos pasos en orden

Esta guía te ayudará a completar la configuración multi-tenant de tu aplicación Punto PYMES.

---

## 📋 **PASO 1: Ejecutar scripts SQL en Supabase**

### 1.1. Script de Request Types (OBLIGATORIO)
Ve a **Supabase → SQL Editor** y ejecuta el archivo:
```
fix-request-types-company-id.sql
```

**¿Qué hace este script?**
- Agrega la columna `company_id` a la tabla `request_types`
- Asigna todos los request_types existentes a la primera empresa

### 1.2. Script de Usuarios Existentes (OBLIGATORIO)
Ejecuta el archivo:
```
fix-existing-users-company-id.sql
```

**¿Qué hace este script?**
- Asigna `company_id` a todos los usuarios, empleados, departamentos, asistencias y solicitudes existentes
- Muestra un reporte de cuántos registros tienen/no tienen `company_id`

### 1.3. Script RLS (Row Level Security) - OPCIONAL PERO RECOMENDADO
Ejecuta el archivo:
```
enable-rls-multi-tenant.sql
```

**¿Qué hace este script?**
- Activa Row Level Security en todas las tablas
- Garantiza que cada empresa SOLO vea sus propios datos
- Protege a nivel de base de datos (incluso si hay errores en el código)

---

## 🔄 **PASO 2: Reiniciar la aplicación**

1. Detén el servidor de desarrollo (Ctrl+C)
2. Vuelve a iniciarlo:
```bash
npm run dev
```

---

## ✅ **PASO 3: Verificar que funciona**

### 3.1. Verificar usuario actual
1. Inicia sesión con tu cuenta
2. Abre las **DevTools** (F12)
3. Ve a la pestaña **Console**
4. Verifica que no haya errores de "company_id"

### 3.2. Probar creación de empleados
1. Ve a **Perfiles**
2. Haz clic en **Agregar Empleado**
3. Completa el formulario
4. El empleado debería crearse correctamente
5. **IMPORTANTE:** Anota el correo y contraseña generados

### 3.3. Probar inicio de sesión del nuevo empleado
1. Cierra sesión
2. Inicia sesión con las credenciales del empleado nuevo
3. **Verifica que puedas ver:**
   - Dashboard
   - Perfiles (solo si tiene permisos)
   - Asistencias
   - Permisos

---

## 🏢 **PASO 4: Probar Multi-Tenant (Opcional)**

### 4.1. Crear una segunda empresa
1. Inicia sesión como **SuperAdmin**
   - Usuario: `superadmin@puntopymes.com`
   - Contraseña: `SuperAdmin123!`
2. Ve a **Dashboard SuperAdmin**
3. Haz clic en **Registrar Empresa**
4. Completa el formulario con datos de prueba
5. **Anota las credenciales del administrador**

### 4.2. Verificar aislamiento de datos
1. Inicia sesión con el admin de la **Empresa A**
2. Crea algunos empleados y registra asistencias
3. Cierra sesión
4. Inicia sesión con el admin de la **Empresa B**
5. **Verifica que NO veas los datos de la Empresa A**

---

## 🐛 **SOLUCIÓN DE PROBLEMAS**

### Error: "No company ID available"
**Causa:** El usuario no tiene `company_id` asignado

**Solución:**
1. Ejecuta el script `fix-existing-users-company-id.sql`
2. Reinicia la aplicación
3. Cierra sesión e inicia sesión nuevamente

---

### Error: "column request_types.company_id does not exist"
**Causa:** No se ejecutó el script de request_types

**Solución:**
1. Ejecuta el script `fix-request-types-company-id.sql`
2. Reinicia la aplicación

---

### Error: "invalid input syntax for type uuid: 'undefined'"
**Causa:** Se está pasando `undefined` como `company_id`

**Solución:**
1. Verifica que hayas ejecutado TODOS los scripts SQL
2. Asegúrate de haber reiniciado la aplicación
3. Cierra sesión e inicia sesión nuevamente
4. Si el problema persiste, verifica en Supabase que tu usuario tenga `company_id` asignado:
```sql
SELECT id, email, company_id FROM users WHERE email = 'tu_email@ejemplo.com';
```

---

### Los usuarios ven datos de otras empresas
**Causa:** RLS (Row Level Security) no está activado

**Solución:**
1. Ejecuta el script `enable-rls-multi-tenant.sql`
2. Verifica que las políticas estén activas en Supabase:
   - Ve a **Database → Tables → employees**
   - Haz clic en **RLS**
   - Deberías ver políticas activas

---

## 📊 **VERIFICACIÓN FINAL**

Ejecuta esta consulta en Supabase para verificar que todo esté correcto:

```sql
-- Verificar que todos los usuarios tengan company_id
SELECT 
  u.email,
  u.company_id,
  c.name as company_name,
  CASE 
    WHEN u.company_id IS NULL THEN '❌ SIN COMPANY_ID'
    ELSE '✅ CORRECTO'
  END as status
FROM users u
LEFT JOIN companies c ON u.company_id = c.id
WHERE u.id != '00000000-0000-0000-0000-000000000001' -- Excluir SuperAdmin
ORDER BY status, u.email;
```

**Resultado esperado:**
- Todos los usuarios (excepto SuperAdmin) deben tener `company_id`
- Estado debe ser "✅ CORRECTO" para todos

---

## 📝 **RESUMEN DE ARCHIVOS**

| Archivo | Descripción | ¿Cuándo ejecutar? |
|---------|-------------|-------------------|
| `multi-tenant-setup.sql` | Configuración inicial (ya debería estar ejecutado) | Una sola vez al inicio |
| `fix-request-types-company-id.sql` | Agrega company_id a request_types | **AHORA (obligatorio)** |
| `fix-existing-users-company-id.sql` | Actualiza usuarios existentes | **AHORA (obligatorio)** |
| `enable-rls-multi-tenant.sql` | Activa seguridad a nivel de BD | Recomendado (opcional) |

---

## 🎉 **¡Listo!**

Si completaste todos los pasos y no hay errores:
- ✅ Multi-tenant está funcionando
- ✅ Cada empresa tiene sus propios datos aislados
- ✅ Los nuevos empleados se crean correctamente
- ✅ El sistema está protegido con RLS

---

## 📞 **¿Necesitas ayuda?**

Si encuentras algún problema:
1. Verifica que hayas ejecutado TODOS los scripts SQL
2. Asegúrate de haber reiniciado la aplicación
3. Revisa los logs en la consola del navegador (F12)
4. Verifica los datos en Supabase directamente

¡Buena suerte! 🚀

