# 🚀 Guía Rápida - Nuevos Módulos y Filtros

## ✅ ¿Qué se implementó?

### 1. Filtro de "Personal" para Empleados
- Los **empleados regulares** ya NO ven el módulo "Personal" en el sidebar
- Solo lo ven: **AdminRRHH**, **Manager** y **SuperAdmin**

### 2. 5 Nuevos Módulos Agregados
- 📁 **Proyectos** - Para gestionar proyectos del equipo
- 📦 **Inventario** - Para controlar recursos y activos
- 📚 **Documentos** - Para almacenar documentos importantes
- 🎓 **Capacitaciones** - Para programas de formación
- ✅ **Evaluaciones** - Para evaluaciones de desempeño

## 🏃‍♂️ Cómo Probar (2 minutos)

### Paso 1: Reiniciar la aplicación

```bash
# Si está corriendo, detén con Ctrl+C
# Luego inicia:
npm run dev
```

### Paso 2: Probar como Empleado

1. **Inicia sesión** con un usuario empleado (ej: `juan@punto.com`)
2. **Mira el sidebar** - NO deberías ver "Personal"
3. **Verifica los nuevos módulos** - Deberías ver Proyectos, Inventario, etc.
4. **Haz clic** en cada módulo nuevo para verificar que cargue

### Paso 3: Probar como Admin

1. **Cierra sesión** y entra con admin (ej: `admin@punto.com`)
2. **Mira el sidebar** - SÍ deberías ver "Personal"
3. **Haz clic en "Personal"** - Deberías ver la gestión de empleados
4. **Accede a los módulos nuevos** también

## 🔍 Verificar Roles en la Base de Datos

Si no estás seguro del rol de un usuario:

```sql
-- Ejecuta esto en Supabase SQL Editor:
SELECT u.email, r.name as rol 
FROM users u
JOIN user_roles ur ON u.id = ur.user_id
JOIN roles r ON ur.role_id = r.id
WHERE u.email = 'TU_EMAIL_AQUI';
```

O simplemente ejecuta: `verificar-roles-usuarios.sql`

## 🎨 Personalizar Módulos (Solo Admins)

1. Haz clic en **"Personalizar"** en el sidebar
2. Ve a la pestaña **"Navegación"**
3. Puedes:
   - ✅ Ocultar/Mostrar módulos
   - ✅ Reordenar módulos
   - ✅ Cambiar el orden

## 📱 Módulos Disponibles Ahora

| # | Módulo | Ruta | Todos | Solo Admin |
|---|--------|------|-------|------------|
| 1 | Inicio | `/` | ✓ | ✓ |
| 2 | Tareas | `/tareas` | ✓ | ✓ |
| 3 | Proyectos | `/proyectos` | ✓ | ✓ |
| 4 | Asistencia | `/asistencia` | ✓ | ✓ |
| 5 | Permisos | `/permisos` | ✓ | ✓ |
| 6 | **Personal** | `/personal` | ✗ | ✓ |
| 7 | Inventario | `/inventario` | ✓ | ✓ |
| 8 | Documentos | `/documentos` | ✓ | ✓ |
| 9 | Capacitaciones | `/capacitaciones` | ✓ | ✓ |
| 10 | Evaluaciones | `/evaluaciones` | ✓ | ✓ |
| 11 | Reportes | `/reportes` | ✓ | ✓ |
| 12 | Calendario | `/calendario` | ✓ | ✓ |
| 13 | Notificaciones | `/notificaciones` | ✓ | ✓ |
| 14 | Configuración | `/configuracion` | ✓ | ✓ |

## ❓ Problemas Comunes

### "Sigo viendo Personal siendo empleado"

**Solución**: 
1. Cierra sesión completamente
2. Limpia caché del navegador (Ctrl+Shift+R)
3. Vuelve a iniciar sesión

### "No veo los módulos nuevos"

**Solución**:
1. Refresca la página (F5)
2. Verifica que el servidor esté corriendo
3. Si eres admin, verifica que no los hayas ocultado en "Personalizar"

### "Los módulos nuevos dan error 404"

**Solución**:
1. Asegúrate de haber guardado todos los archivos
2. Reinicia el servidor (Ctrl+C, luego `npm run dev`)

## 📚 Documentación Completa

- **MODULOS-SIDEBAR-ACTUALIZADOS.md** - Documentación técnica completa
- **verificar-roles-usuarios.sql** - Script para verificar roles

## 🎉 ¡Listo!

Tu sistema ahora tiene:
- ✅ Filtro de "Personal" para empleados
- ✅ 5 módulos nuevos completamente funcionales
- ✅ Total de 14 módulos en el sistema
- ✅ Personalización completa del sidebar

Los empleados tienen acceso a **13 módulos** (todo excepto Personal).

Los administradores tienen acceso a **todos los 14 módulos**.
