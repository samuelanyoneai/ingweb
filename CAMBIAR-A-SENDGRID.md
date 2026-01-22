# Cambiar de Resend a SendGrid

## ¿Por qué SendGrid?

✅ Permite enviar a CUALQUIER email sin verificar dominio
✅ 100 emails gratis al día
✅ Más flexible para desarrollo

## Pasos para cambiar:

### 1. Crear cuenta en SendGrid
https://signup.sendgrid.com/

### 2. Obtener API Key
1. Settings → API Keys
2. Create API Key
3. Full Access
4. Copiar la key (empieza con SG.)

### 3. Instalar SendGrid
```bash
npm install @sendgrid/mail
```

### 4. Actualizar server.js

Reemplaza todo el contenido con:

```javascript
// Servidor Backend con SendGrid
import express from 'express';
import cors from 'cors';
import sgMail from '@sendgrid/mail';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3001;

// Configurar SendGrid
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

// Middleware
app.use(cors());
app.use(express.json());

// Endpoint para enviar emails
app.post('/api/send-email', async (req, res) => {
  try {
    const { to, subject, html } = req.body;

    console.log('📧 Enviando email a:', to);

    const msg = {
      to: to,
      from: 'noreply@punto.com', // Verifica este email en SendGrid
      subject: subject,
      html: html,
    };

    await sgMail.send(msg);

    console.log('✅ Email enviado exitosamente!');

    res.json({ success: true, data: { id: Date.now() } });
  } catch (error) {
    console.error('❌ Error al enviar email:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', service: 'Email API (SendGrid)' });
});

app.listen(PORT, () => {
  console.log(`
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  📧 Email API Server (SendGrid)
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  ✅ Servidor corriendo en:
     http://localhost:${PORT}
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `);
});
```

### 5. Actualizar .env

Cambia:
```env
VITE_RESEND_API_KEY=re_xxx
```

Por:
```env
SENDGRID_API_KEY=SG.xxx
```

### 6. Verificar el remitente en SendGrid

1. Settings → Sender Authentication
2. Single Sender Verification
3. Agrega tu email (ej: samucoreyes@gmail.com)
4. Verifica el email
5. Usa ese email en `from:`

### 7. Reiniciar servidor

```bash
# Ctrl+C para detener
npm run server
```

## Ventajas de SendGrid

✅ Envías a CUALQUIER email inmediatamente
✅ No necesitas dominio propio
✅ Solo verifica tu email remitente
✅ 100 emails/día gratis
✅ Mejor para desarrollo/testing

## Desventajas

⚠️ Emails pueden ir a spam más fácilmente
⚠️ Requiere verificar email remitente
⚠️ Interfaz más compleja que Resend

