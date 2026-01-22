# 🚀 Cómo Ejecutar el Proyecto - Punto Pymes

## ⚡ Guía Rápida (5 minutos)

### Paso 1: Configurar Variables de Entorno

Crea un archivo llamado `.env` en la raíz del proyecto (mismo nivel que `package.json`) con este contenido:

```env
VITE_SUPABASE_URL=https://awxukfqopzdiatebxjwn.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF3eHVrZnFvcHpkaWF0ZWJ4anduIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzQxMzI0NzgsImV4cCI6MjA0OTcwODQ3OH0.dTaIxB9L-fMPE4M_P8e0gBzMz8Hu5hMV6q5KpXqYDyE
```

**Importante**: Asegúrate de que el archivo se llame exactamente `.env` (con el punto al inicio)

---

### Paso 2: Configurar Base de Datos en Supabase

1. Ve a https://supabase.com e inicia sesión
2. Selecciona tu proyecto (el que tiene la URL `awxukfqopzdiatebxjwn`)
3. En el menú lateral, haz clic en **"SQL Editor"**
4. Abre el archivo `database-setup.sql` de este proyecto
5. Copia TODO el contenido del archivo
6. Pégalo en el SQL Editor de Supabase
7. Haz clic en el botón **"Run"** (▶️) en la esquina inferior derecha
8. Espera a que termine (deberías ver "Success" en verde)

---

### Paso 3: Instalar Dependencias

Abre una terminal en la carpeta del proyecto y ejecuta:

```bash
npm install
```

Espera a que termine de instalar todas las dependencias (~1-2 minutos).

---

### Paso 4: Ejecutar el Proyecto

En la misma terminal, ejecuta:

```bash
npm run dev
```

Deberías ver algo como:

```
VITE v7.1.12  ready in 450 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

---

### Paso 5: Abrir en el Navegador

1. Abre tu navegador (Chrome, Edge, Firefox, etc.)
2. Ve a: http://localhost:5173/
3. Deberías ver la página de login

---

### Paso 6: Iniciar Sesión

Usa cualquiera de estas cuentas:

**Empleados** (pueden registrar asistencia y solicitar permisos):
- Email: `juan@punto.com` | Contraseña: `password`
- Email: `samuel@punto.com` | Contraseña: `password`
- Email: `camilo@punto.com` | Contraseña: `password`

**Administradores** (pueden aprobar permisos y ver todo el equipo):
- Email: `manager@punto.com` | Contraseña: `password`
- Email: `rrhh@punto.com` | Contraseña: `password`
- Email: `admin@punto.com` | Contraseña: `password`

---

## ✅ ¡Ya está listo!

Ahora puedes:
1. **Registrar Asistencia**: Ir a "Asistencia" → Click en "Registrar Entrada"
2. **Solicitar Permisos**: Ir a "Permisos" → Click en "Solicitar Permiso"
3. **Aprobar Solicitudes**: Login como manager → Ir a "Permisos" → Click en ✓ o ✗

---

## 🐛 Solución de Problemas

### Error: "Missing Supabase environment variables"

**Problema**: El archivo `.env` no existe o tiene el nombre incorrecto.

**Solución**:
1. Verifica que el archivo se llame exactamente `.env` (con punto al inicio)
2. Verifica que esté en la raíz del proyecto (mismo nivel que `package.json`)
3. Reinicia el servidor (`Ctrl+C` y luego `npm run dev`)

---

### Error: "Cannot find module '@supabase/supabase-js'"

**Problema**: Las dependencias no se instalaron correctamente.

**Solución**:
```bash
npm install @supabase/supabase-js
```

---

### Error: "Credenciales inválidas" al hacer login

**Problema**: El script SQL no se ejecutó en Supabase.

**Solución**:
1. Ve a Supabase SQL Editor
2. Ejecuta el archivo `database-setup.sql` completo
3. Verifica que en la tabla `users` existan los usuarios
4. Intenta de nuevo

---

### Error: "relation does not exist"

**Problema**: Las tablas no existen en Supabase.

**Solución**:
1. Ve a Supabase → SQL Editor
2. Ejecuta `database-setup.sql`
3. Ve a "Table Editor" y verifica que existan las tablas:
   - users
   - employees
   - attendances
   - requests
   - request_types

---

### No veo mi asistencia o permisos

**Problema**: No hay un empleado vinculado al usuario.

**Solución**:
1. Ve a Supabase → Table Editor → `employees`
2. Verifica que tu usuario tenga un registro en `employees`
3. Verifica que el campo `user_id` esté correcto

---

### El servidor no inicia

**Problema**: El puerto 5173 está ocupado.

**Solución**:
1. Cierra otras aplicaciones que usen el puerto
2. O usa otro puerto:
```bash
npm run dev -- --port 3000
```

---

## 🔄 Comandos Útiles

```bash
# Iniciar servidor de desarrollo
npm run dev

# Compilar para producción
npm run build

# Revisar errores de código
npm run lint

# Ver la build de producción
npm run preview
```

---

## 📱 Probar las Funcionalidades

### 1. Probar Control de Asistencia

1. Login con `juan@punto.com` / `password`
2. Ve a **Asistencia** en el menú lateral
3. Verás una card grande con la fecha de hoy
4. Selecciona ubicación (Oficina/Remoto/Campo)
5. Click en **"Registrar Entrada"**
6. Verás la hora de entrada
7. Espera unos segundos
8. Click en **"Registrar Salida"**
9. Verás las horas trabajadas calculadas
10. Scroll abajo para ver tu historial

### 2. Probar Gestión de Permisos

**Como Empleado:**
1. Login con `juan@punto.com` / `password`
2. Ve a **Permisos**
3. Click en **"Solicitar Permiso"**
4. Selecciona:
   - Tipo: "Vacaciones"
   - Fecha inicio: mañana
   - Fecha fin: 7 días después
   - Motivo: "Vacaciones familiares"
5. Click en **"Enviar Solicitud"**
6. Verás tu solicitud con estado "Pendiente"

**Como Manager:**
1. Logout (click en tu nombre → Logout)
2. Login con `manager@punto.com` / `password`
3. Ve a **Permisos**
4. Verás la solicitud de Juan pendiente
5. Click en el botón ✓ verde para aprobar
6. El estado cambia a "Aprobado"

**Verificar:**
1. Logout
2. Login de nuevo con `juan@punto.com`
3. Ve a **Permisos**
4. Verás tu solicitud **Aprobada**

---

## 🌐 Acceder desde otro dispositivo

Si quieres acceder desde tu celular o tablet:

1. En la terminal donde corre el proyecto, verás algo como:
```
➜  Local:   http://localhost:5173/
➜  Network: http://192.168.1.100:5173/
```

2. Usa la URL de "Network" en tu otro dispositivo
3. Asegúrate de que ambos dispositivos estén en la misma red WiFi

---

## 📊 Ver los Datos en Supabase

Puedes ver los datos guardados en tiempo real:

1. Ve a https://supabase.com
2. Selecciona tu proyecto
3. Click en **"Table Editor"**
4. Selecciona la tabla que quieras ver:
   - `attendances`: Ver asistencias registradas
   - `requests`: Ver solicitudes de permisos
   - `users`: Ver usuarios
   - `employees`: Ver empleados

---

## 🎯 Siguiente Nivel

Una vez que todo funcione, puedes:

1. **Crear más usuarios**: Ejecuta INSERTs en Supabase
2. **Modificar tipos de permisos**: Edita la tabla `request_types`
3. **Personalizar la UI**: Edita los archivos en `src/pages/`
4. **Agregar validaciones**: Edita los archivos en `src/api/`

---

## 📞 ¿Necesitas Ayuda?

Si algo no funciona:

1. **Revisa la consola del navegador**: 
   - Presiona `F12`
   - Ve a la pestaña "Console"
   - Mira si hay errores en rojo

2. **Revisa la terminal**:
   - Mira si hay errores donde corre `npm run dev`

3. **Revisa Supabase**:
   - Ve a tu proyecto en Supabase
   - Click en "Logs" para ver errores de base de datos

4. **Lee la documentación**:
   - `BACKEND-SETUP.md` - Configuración completa
   - `INICIO-RAPIDO.md` - Guía rápida
   - `IMPLEMENTACION-COMPLETA.md` - Detalles técnicos

---

## ✅ Checklist Final

Antes de empezar a usar el sistema, verifica:

- [ ] Archivo `.env` creado con las credenciales correctas
- [ ] Script `database-setup.sql` ejecutado en Supabase
- [ ] `npm install` completado sin errores
- [ ] `npm run dev` corre sin errores
- [ ] Página de login visible en http://localhost:5173/
- [ ] Login exitoso con un usuario de prueba
- [ ] Menú lateral visible con "Asistencia" y "Permisos"

---

## 🎉 ¡Disfruta tu Sistema!

Todo está configurado y listo para usar. El backend está completamente funcional con base de datos real.

**Sin datos hardcoded - Todo se guarda en Supabase** ✅

