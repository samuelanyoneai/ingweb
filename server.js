// Servidor Backend para envío de emails
import express from 'express';
import cors from 'cors';
import { Resend } from 'resend';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3001;

// Inicializar Resend
const resend = new Resend(process.env.VITE_RESEND_API_KEY);

// Middleware
app.use(cors());
app.use(express.json());

// Endpoint para enviar emails
app.post('/api/send-email', async (req, res) => {
  try {
    const { to, subject, html } = req.body;

    console.log('📧 Enviando email a:', to);

    const { data, error } = await resend.emails.send({
      from: 'Punto Pymes <onboarding@resend.dev>',
      to: [to],
      subject: subject,
      html: html,
    });

    if (error) {
      console.error('❌ Error al enviar email:', error);
      return res.status(400).json({ success: false, error: error });
    }

    console.log('✅ Email enviado exitosamente!');
    console.log('   ID:', data.id);

    res.json({ success: true, data: data });
  } catch (error) {
    console.error('💥 Error crítico:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', service: 'Email API' });
});

app.listen(PORT, () => {
  console.log(`
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  📧 Email API Server
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  ✅ Servidor corriendo en:
     http://localhost:${PORT}
  
  ✅ Endpoint de email:
     POST http://localhost:${PORT}/api/send-email
  
  ✅ Health check:
     GET http://localhost:${PORT}/api/health
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `);
});

