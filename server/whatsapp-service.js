// Serviço WhatsApp para automação completa
// Instale: npm install twilio

const twilio = require('twilio');

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// Função para enviar WhatsApp automático
async function sendWhatsAppAPI(phoneNumber, message) {
  try {
    const result = await client.messages.create({
      body: message,
      from: 'whatsapp:+14155238886', // Número do Twilio
      to: `whatsapp:+55${phoneNumber}`
    });
    
    console.log('✅ WhatsApp enviado:', result.sid);
    return result;
  } catch (error) {
    console.error('❌ Erro WhatsApp:', error);
    throw error;
  }
}

module.exports = { sendWhatsAppAPI };
