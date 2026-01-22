# Configurar SendGrid para Envío de Emails

## 📦 Instalación

```bash
npm install @sendgrid/mail
```

## 🔑 Obtener API Key

1. Crea cuenta en: https://sendgrid.com/
2. Ve a Settings → API Keys
3. Create API Key (Full Access)
4. Copia la key (empieza con SG.)

## ⚙️ Configuración

### 1. Agregar al `.env`

```env
VITE_SENDGRID_API_KEY=SG.tu_api_key_aqui
VITE_EMAIL_FROM=noreply@tupunto.com
```

### 2. Actualizar `src/lib/email.ts`

Reemplaza el código de Resend con este:

```typescript
import sgMail from '@sendgrid/mail'

// Configurar SendGrid
sgMail.setApiKey(import.meta.env.VITE_SENDGRID_API_KEY || '')

export async function sendEmail({ to, subject, html }: SendEmailParams): Promise<boolean> {
  try {
    const msg = {
      to: to,
      from: import.meta.env.VITE_EMAIL_FROM || 'noreply@tupunto.com',
      subject: subject,
      html: html,
    }

    await sgMail.send(msg)
    console.log('✅ Email enviado exitosamente con SendGrid')
    return true
  } catch (error) {
    console.error('Error al enviar email:', error)
    return false
  }
}
```

## 📧 Verificar Dominio (Opcional pero recomendado)

Para evitar spam, verifica tu dominio en SendGrid:

1. Settings → Sender Authentication
2. Domain Authentication
3. Sigue los pasos para agregar registros DNS

## 🧪 Probar

```typescript
// Código de prueba
import { sendEmail } from './lib/email'

await sendEmail({
  to: 'test@example.com',
  subject: 'Test',
  html: '<h1>¡Funciona!</h1>'
})
```

## 💰 Límites Gratuitos

- **Gratis**: 100 emails/día (forever)
- **Essential**: $19.95/mes - 50,000 emails
- **Pro**: $89.95/mes - 100,000 emails

## 🆘 Troubleshooting

### Error: "The provided authorization grant is invalid"
- Revisa que la API key sea correcta
- Asegúrate de que tenga permisos "Full Access"

### Emails no llegan
- Verifica carpeta de spam
- Confirma que el dominio esté verificado
- Revisa el Dashboard de SendGrid para ver el status

### Error de CORS
- SendGrid se usa en el servidor, no en el cliente
- Si usas Vite, puedes crear un proxy en vite.config.ts

