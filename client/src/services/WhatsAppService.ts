// Serviço WhatsApp Híbrido
export class WhatsAppService {
  static async sendMessage(phoneNumber: string, message: string, auto: boolean = false) {
    if (auto && process.env.NODE_ENV === 'production') {
      // Ambiente de produção - usa API paga
      return this.sendAutomaticMessage(phoneNumber, message);
    } else {
      // Desenvolvimento/teste - usa Deep Link gratuito
      return this.sendWithDeepLink(phoneNumber, message);
    }
  }

  private static sendWithDeepLink(phoneNumber: string, message: string) {
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    const whatsappUrl = `https://wa.me/55${cleanPhone}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    return { success: true, method: 'deeplink' };
  }

  private static async sendAutomaticMessage(phoneNumber: string, message: string) {
    // Implementação futura com Twilio/Z-API
    try {
      const response = await fetch('/api/send-whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber, message })
      });
      return await response.json();
    } catch (error) {
      console.error('Erro ao enviar mensagem automática:', error);
      // Fallback para Deep Link
      return this.sendWithDeepLink(phoneNumber, message);
    }
  }
}
