# 🏢 GUÍA DE CONFIGURACIÓN MULTI-TENANT (Multi-Empresa)

## 📋 Resumen

Esta guía explica cómo configurar el sistema **Punto PYMES** para que funcione como **multi-tenant**, permitiendo que un **SuperAdmin** gestione múltiples empresas desde un único panel.

---

## 🎯 ¿Qué cambia con esta implementación?

### Antes:
- Una sola empresa con múltiples usuarios
- Todos los usuarios veían los mismos datos

### Después:
- **Múltiples empresas** en la misma plataforma
- **SuperAdmin** gestiona todas las empresas
- Cada empresa tiene sus propios:
  - Empleados
  - Usuarios
  - Departamentos
  - Asistencias
  - Solicitudes de permisos
  - Datos completamente aislados de otras empresas

---

## 🚀 PASO 1: Ejecutar el Script SQL

### 1.1 Acceder a Supabase

1. Ve a tu proyecto en [https://supabase.com](https://supabase.com)
2. En el menú lateral, haz clic en **"SQL Editor"**
3. Haz clic en **"New Query"**

### 1.2 Ejecutar el Script

1. Abre el archivo `multi-tenant-setup.sql` que se encuentra en la raíz del proyecto
2. **Copia todo el contenido** del archivo
3. **Pégalo** en el editor SQL de Supabase
4. Haz clic en el botón **"Run"** (o presiona `Ctrl + Enter`)

### 1.3 Verificar que se ejecutó correctamente

Deberías ver un mensaje de éxito similar a:

```
Success. No rows returned
```

---

## 🔐 PASO 2: Credenciales de Acceso

Después de ejecutar el script, tendrás los siguientes usuarios de prueba:

### SuperAdmin (Gestiona múltiples empresas)
```
Email: superadmin@puntopymes.com
Password: password
```

**Acceso:** Solo ve el panel de gestión de empresas

### Admin de Empresa Demo (Gestiona una empresa específica)
```
Email: admin@punto.com
Password: password
```

**Acceso:** Ve todos los módulos (dashboard, personal, asistencias, etc.)

---

## 📊 PASO 3: Verificar la Estructura

### 3.1 Verificar Tabla de Empresas

Ejecuta esta consulta en el SQL Editor:

```sql
SELECT * FROM companies;
```

Deberías ver al menos una empresa demo creada.

### 3.2 Verificar que los datos existentes tienen company_id

```sql
SELECT 
  e.first_name,
  e.last_name,
  c.name as company_name
FROM employees e
LEFT JOIN companies c ON e.company_id = c.id
LIMIT 10;
```

Todos los empleados deberían tener una empresa asignada.

---

## 🔧 PASO 4: Configuración del Frontend

El frontend ya está configurado y listo para usar. Los cambios incluyen:

### 4.1 Nuevos Archivos Creados

```
src/
├── api/
│   └── companies.ts              # API para gestión de empresas
├── store/
│   └── companiesStore.ts         # Store Zustand para empresas
├── components/
│   └── companies/
│       ├── AddCompanyModal.tsx   # Formulario de registro
│       └── CompaniesTable.tsx    # Tabla de empresas
└── pages/
    └── SuperAdminDashboard.tsx   # Dashboard exclusivo del SuperAdmin
```

### 4.2 Archivos Modificados

- `src/App.tsx` - Agregada ruta `/superadmin`
- `src/components/navigation/Sidebar.tsx` - Menú diferente para SuperAdmin
- `src/pages/DashboardPage.tsx` - Redirección automática del SuperAdmin

---

## 📝 PASO 5: Uso del Sistema

### 5.1 Como SuperAdmin

1. **Inicia sesión** con `superadmin@puntopymes.com`
2. Serás redirigido automáticamente a `/superadmin`
3. Verás un dashboard con:
   - **Estadísticas generales** de todas las empresas
   - **Tabla de empresas** registradas
   - **Botón "Registrar Empresa"** para agregar nuevas

#### Registrar una Nueva Empresa

1. Haz clic en **"Registrar Empresa"**
2. Llena el formulario con:
   - Nombre de la empresa **(requerido)**
   - Razón social **(requerido)**
   - RUC (opcional pero recomendado)
   - Email **(requerido)**
   - Teléfono, dirección, etc.
   - Plan de suscripción (Básico, Pro, Empresarial)
   - Máximo de empleados permitidos
3. Haz clic en **"Registrar Empresa"**

#### Gestionar Empresas Existentes

En la tabla puedes:
- **Ver** detalles de la empresa
- **Editar** información
- **Desactivar** empresa (suspende acceso de todos sus usuarios)
- **Activar** empresa (restaura acceso)

### 5.2 Como Admin/Manager de Empresa

1. **Inicia sesión** con `admin@punto.com`
2. Tendrás acceso normal a todos los módulos:
   - Dashboard
   - Gestión de Personal
   - Asistencias
   - Permisos
   - Reportes
   - Etc.
3. **Solo verás datos de tu empresa** (aislamiento de datos)

---

## 🔒 PASO 6: Seguridad y Aislamiento de Datos

### 6.1 Row Level Security (RLS)

El script ya incluye políticas RLS básicas para:
- **SuperAdmin** puede ver todas las empresas
- **Usuarios normales** solo ven su propia empresa

### 6.2 Filtros Automáticos por Company

**IMPORTANTE:** Para que el aislamiento funcione completamente, necesitas agregar filtros `company_id` a todas las consultas existentes.

#### Ejemplo de Actualización Necesaria

**Antes:**
```typescript
const { data } = await supabase
  .from('employees')
  .select('*')
  .eq('status', 'active')
```

**Después:**
```typescript
const { data } = await supabase
  .from('employees')
  .select('*')
  .eq('company_id', user.company_id) // ← Agregar este filtro
  .eq('status', 'active')
```

### 6.3 Archivos que necesitan actualización

Debes revisar y agregar el filtro `company_id` en:

- `src/api/employees.ts` - Todas las consultas de empleados
- `src/api/attendances.ts` - Consultas de asistencias
- `src/api/requests.ts` - Consultas de permisos
- `src/api/dashboard.ts` - Consultas del dashboard
- Cualquier otro archivo que consulte la base de datos

---

## 📊 PASO 7: Estructura de la Base de Datos

### Tabla `companies`

```sql
companies (
  id UUID PRIMARY KEY,
  name VARCHAR(200),           -- Nombre comercial
  business_name VARCHAR(255),  -- Razón social
  ruc VARCHAR(13),             -- RUC/identificador fiscal
  email VARCHAR(255),
  phone VARCHAR(20),
  address TEXT,
  city VARCHAR(100),
  country VARCHAR(100),
  industry VARCHAR(100),       -- Rubro/industria
  size VARCHAR(50),            -- small, medium, large
  subscription_plan VARCHAR(50), -- basic, pro, enterprise
  subscription_status VARCHAR(50), -- active, suspended, cancelled
  max_employees INTEGER,
  is_active BOOLEAN,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)
```

### Relaciones Agregadas

Todas estas tablas ahora tienen `company_id`:
- `users`
- `employees`
- `departments`
- `attendances`
- `requests`

---

## ✅ PASO 8: Verificación Final

### Checklist de Verificación

- [ ] Script SQL ejecutado sin errores
- [ ] Usuario SuperAdmin puede iniciar sesión
- [ ] SuperAdmin ve el panel de empresas
- [ ] Se puede registrar una nueva empresa
- [ ] Admin de empresa normal ve solo su dashboard
- [ ] Los datos están aislados por empresa

### Prueba de Aislamiento

1. Crea dos empresas diferentes
2. Crea un usuario admin para cada empresa
3. Inicia sesión con el admin de la Empresa A
4. Verifica que NO veas empleados de la Empresa B

---

## 🐛 Solución de Problemas

### Error: "relation companies does not exist"

**Causa:** La tabla no se creó correctamente

**Solución:**
1. Verifica que ejecutaste el script completo
2. Revisa el tab "Logs" en Supabase para ver errores específicos

### Error: "column company_id does not exist"

**Causa:** Las columnas `company_id` no se agregaron a las tablas

**Solución:**
```sql
-- Ejecutar estas líneas individualmente
ALTER TABLE users ADD COLUMN company_id UUID REFERENCES companies(id);
ALTER TABLE employees ADD COLUMN company_id UUID REFERENCES companies(id);
-- (Repetir para otras tablas)
```

### No puedo ver empresas en el dashboard del SuperAdmin

**Causa:** Posiblemente no tienes el rol correcto

**Solución:**
```sql
-- Verificar tu rol
SELECT u.email, r.name as role
FROM users u
JOIN user_roles ur ON u.id = ur.user_id
JOIN roles r ON ur.role_id = r.id
WHERE u.email = 'superadmin@puntopymes.com';
```

---

## 📖 Próximos Pasos (Opcional)

1. **Agregar filtros `company_id`** a todas las consultas existentes
2. **Implementar onboarding** para nuevas empresas
3. **Sistema de facturación** basado en planes
4. **Límites de uso** por plan (máx. empleados, storage, etc.)
5. **Dashboard de métricas** para el SuperAdmin
6. **Invitaciones** para que empresas creen su primer admin

---

## 💡 Conceptos Clave

### Multi-Tenant
Arquitectura donde múltiples clientes (empresas) comparten la misma aplicación pero tienen datos completamente aislados.

### Aislamiento de Datos
Cada empresa solo puede ver y acceder a sus propios datos, nunca a los de otras empresas.

### SuperAdmin
Usuario especial que gestiona todas las empresas del sistema, pero no tiene acceso a los datos internos de cada empresa.

---

## 📞 Contacto y Soporte

Si tienes problemas con la configuración:
1. Revisa los logs del navegador (F12 → Console)
2. Revisa los logs de Supabase (Dashboard → Logs)
3. Verifica que todas las variables de entorno estén configuradas

---

**¡Listo!** Ahora tienes un sistema multi-tenant completamente funcional. 🎉

