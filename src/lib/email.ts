// ============================================
// SERVICIO DE EMAIL CON BACKEND
// ============================================

// URL del servidor backend de emails
const EMAIL_API_URL = 'http://localhost:3001/api/send-email'

export type SendEmailParams = {
  to: string
  subject: string
  html: string
}

/**
 * Envía un email usando Resend
 * 
 * Para activar el envío real:
 * 1. Instalar: npm install resend
 * 2. Crear cuenta en https://resend.com
 * 3. Agregar VITE_RESEND_API_KEY al .env
 * 4. Descomentar el código de Resend
 */
export async function sendEmail({ to, subject, html }: SendEmailParams): Promise<boolean> {
  try {
    // Llamar al servidor backend para enviar el email
    const response = await fetch(EMAIL_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to,
        subject,
        html,
      }),
    })

    const result = await response.json()

    if (!response.ok || !result.success) {
      console.error('❌ Error al enviar email:', result.error)
      
      // Fallback: mostrar en consola si falla el envío
      console.log(`
        =====================================
        📧 EMAIL (Falló el envío, mostrando contenido)
        =====================================
        Para: ${to}
        Asunto: ${subject}
        Error: ${JSON.stringify(result.error)}
        =====================================
      `)
      
      return false
    }

    console.log('✅ Email enviado exitosamente!')
    console.log('📧 ID del email:', result.data?.id)
    console.log('📬 Destinatario:', to)
    
    return true
  } catch (error) {
    console.error('💥 Error crítico al enviar email:', error)
    
    // Fallback en caso de error de red
    console.log(`
      =====================================
      📧 EMAIL (Error de conexión)
      =====================================
      Para: ${to}
      Asunto: ${subject}
      Error: No se pudo conectar al servidor de email
      
      Asegúrate de que el servidor backend esté corriendo:
      npm run server
      =====================================
    `)
    
    return false
  }
}

/**
 * Genera el HTML del email de bienvenida con credenciales
 */
export function generateWelcomeEmailHTML(
  employeeName: string,
  corporateEmail: string,
  password: string
): string {
  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Bienvenido a Punto Pymes</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 30px;
          text-align: center;
          border-radius: 10px 10px 0 0;
        }
        .content {
          background: #ffffff;
          padding: 30px;
          border: 1px solid #e0e0e0;
        }
        .credentials {
          background: #f8f9fa;
          padding: 20px;
          border-radius: 8px;
          border-left: 4px solid #667eea;
          margin: 20px 0;
        }
        .credential-item {
          margin: 10px 0;
        }
        .credential-label {
          font-weight: bold;
          color: #667eea;
        }
        .credential-value {
          font-family: 'Courier New', monospace;
          font-size: 16px;
          color: #333;
          background: #fff;
          padding: 8px 12px;
          border-radius: 4px;
          display: inline-block;
          margin-top: 5px;
        }
        .button {
          display: inline-block;
          background: #667eea;
          color: white;
          padding: 12px 30px;
          text-decoration: none;
          border-radius: 5px;
          margin: 20px 0;
        }
        .footer {
          background: #f8f9fa;
          padding: 20px;
          text-align: center;
          border-radius: 0 0 10px 10px;
          color: #666;
          font-size: 14px;
        }
        .warning {
          background: #fff3cd;
          border: 1px solid #ffc107;
          padding: 15px;
          border-radius: 5px;
          margin: 20px 0;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>¡Bienvenido a Punto Pymes!</h1>
      </div>
      
      <div class="content">
        <p>Hola <strong>${employeeName}</strong>,</p>
        
        <p>¡Bienvenido al equipo de Punto Pymes! Nos complace tenerte con nosotros.</p>
        
        <p>Tu cuenta ha sido creada exitosamente. A continuación encontrarás tus credenciales de acceso:</p>
        
        <div class="credentials">
          <div class="credential-item">
            <div class="credential-label">📧 Correo Corporativo:</div>
            <div class="credential-value">${corporateEmail}</div>
          </div>
          
          <div class="credential-item">
            <div class="credential-label">🔒 Contraseña Temporal:</div>
            <div class="credential-value">${password}</div>
          </div>
        </div>
        
        <div class="warning">
          <strong>⚠️ Importante:</strong> Por tu seguridad, te recomendamos cambiar tu contraseña después del primer inicio de sesión.
        </div>
        
        <p style="text-align: center;">
          <a href="http://localhost:5173/login" class="button">Iniciar Sesión</a>
        </p>
        
        <p>Si tienes alguna pregunta o necesitas ayuda, no dudes en contactar al departamento de Recursos Humanos.</p>
        
        <p>¡Que tengas un excelente día!</p>
        
        <p>
          Saludos,<br>
          <strong>Equipo de Punto Pymes</strong>
        </p>
      </div>
      
      <div class="footer">
        <p>Este es un correo automático, por favor no responder.</p>
        <p>&copy; ${new Date().getFullYear()} Punto Pymes. Todos los derechos reservados.</p>
      </div>
    </body>
    </html>
  `
}

/**
 * Envía las credenciales de un nuevo empleado
 */
export async function sendCredentialsEmail(
  personalEmail: string,
  employeeName: string,
  corporateEmail: string,
  password: string
): Promise<boolean> {
  const html = generateWelcomeEmailHTML(employeeName, corporateEmail, password)
  
  return sendEmail({
    to: personalEmail,
    subject: '🎉 Bienvenido a Punto Pymes - Tus Credenciales de Acceso',
    html: html,
  })
}

/**
 * Genera el HTML del email de recuperación de contraseña
 */
export function generatePasswordResetEmailHTML(
  userName: string,
  corporateEmail: string,
  newPassword: string
): string {
  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Recuperación de Contraseña - Punto Pymes</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
          color: white;
          padding: 30px;
          text-align: center;
          border-radius: 10px 10px 0 0;
        }
        .content {
          background: #ffffff;
          padding: 30px;
          border: 1px solid #e0e0e0;
        }
        .credentials {
          background: #f8f9fa;
          padding: 20px;
          border-radius: 8px;
          border-left: 4px solid #f59e0b;
          margin: 20px 0;
        }
        .credential-item {
          margin: 10px 0;
        }
        .credential-label {
          font-weight: bold;
          color: #d97706;
        }
        .credential-value {
          font-family: 'Courier New', monospace;
          font-size: 16px;
          color: #333;
          background: #fff;
          padding: 8px 12px;
          border-radius: 4px;
          display: inline-block;
          margin-top: 5px;
        }
        .button {
          display: inline-block;
          background: #f59e0b;
          color: white;
          padding: 12px 30px;
          text-decoration: none;
          border-radius: 5px;
          margin: 20px 0;
        }
        .footer {
          background: #f8f9fa;
          padding: 20px;
          text-align: center;
          border-radius: 0 0 10px 10px;
          color: #666;
          font-size: 14px;
        }
        .warning {
          background: #fff3cd;
          border: 1px solid #ffc107;
          padding: 15px;
          border-radius: 5px;
          margin: 20px 0;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>🔐 Recuperación de Contraseña</h1>
      </div>
      
      <div class="content">
        <p>Hola <strong>${userName}</strong>,</p>
        
        <p>Hemos recibido una solicitud para restablecer la contraseña de tu cuenta en Punto Pymes.</p>
        
        <p>Tu contraseña ha sido actualizada exitosamente. A continuación encontrarás tus nuevas credenciales:</p>
        
        <div class="credentials">
          <div class="credential-item">
            <div class="credential-label">📧 Tu Correo:</div>
            <div class="credential-value">${corporateEmail}</div>
          </div>
          
          <div class="credential-item">
            <div class="credential-label">🔒 Nueva Contraseña:</div>
            <div class="credential-value">${newPassword}</div>
          </div>
        </div>
        
        <div class="warning">
          <strong>⚠️ Importante:</strong> Por tu seguridad, te recomendamos cambiar esta contraseña después de iniciar sesión.
        </div>
        
        <p style="text-align: center;">
          <a href="http://localhost:5173/login" class="button">Iniciar Sesión</a>
        </p>
        
        <p>Si no solicitaste este cambio de contraseña, por favor contacta inmediatamente al departamento de Recursos Humanos.</p>
        
        <p>
          Saludos,<br>
          <strong>Equipo de Punto Pymes</strong>
        </p>
      </div>
      
      <div class="footer">
        <p>Este es un correo automático, por favor no responder.</p>
        <p>&copy; ${new Date().getFullYear()} Punto Pymes. Todos los derechos reservados.</p>
      </div>
    </body>
    </html>
  `
}

/**
 * Envía la nueva contraseña por email
 */
export async function sendPasswordResetEmail(
  recipientEmail: string,
  userName: string,
  corporateEmail: string,
  newPassword: string
): Promise<boolean> {
  const html = generatePasswordResetEmailHTML(userName, corporateEmail, newPassword)
  
  return sendEmail({
    to: recipientEmail,
    subject: '🔐 Recuperación de Contraseña - Punto Pymes',
    html: html,
  })
}
