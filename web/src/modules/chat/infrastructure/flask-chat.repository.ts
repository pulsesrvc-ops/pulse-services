import apiClient from "@/shared/lib/api-client";
import { Conversation, PhoneNumber, ChatStatus } from "../domain/chat.types";

/**
 * Repositório de Chat consumindo a API Flask.
 * Camada de Infrastructure (DDD).
 */
export class FlaskChatRepository {
  async getPhoneNumbers(): Promise<PhoneNumber[]> {
    const response = await apiClient.get('/api/numeros');
    return response.data.map((n: any) => ({
      id: n.phone_id || n.id || n._id,
      display_phone_number: n.display_phone_number || n.number || n.phone_id || 'Sem número',
      verified_name: n.verified_name || n.name || n.display || 'WhatsApp'
    }));
  }

  async getConversations(phoneId: string, status: ChatStatus): Promise<Conversation[]> {
    let statusParam = status === 'CLOSED' ? 'closed' : status;
    let url = `/api/conversas?numeroId=${phoneId}&status=${statusParam}`;
    
    const response = await apiClient.get(url);
    return response.data.map((c: any) => ({
      id: c.id || c._id,
      contactName: c.clientName || c.wa_id || 'Cliente',
      lastMessage: (c.messages && c.messages.length > 0) ? (c.messages[c.messages.length - 1].text || c.messages[c.messages.length - 1].content) : '',
      timestamp: c.updatedAt || c.createdAt,
      status: c.status,
      unreadCount: c.unread_count || 0,
      phoneId: phoneId,
      messages: (c.messages || []).map((m: any) => ({
        text: m.text || m.content || '',
        sender: m.sender || m.sender_type || 'bot',
        time: m.timestamp ? new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
        type: m.type || 'text'
      }))
    }));
  }

  async sendMessage(convId: string, text: string): Promise<void> {
    await apiClient.post(`/api/conversas/${convId}/enviar`, {
      type: 'text',
      text: text
    });
  }

  async assumirConversa(convId: string): Promise<any> {
    return (await apiClient.post(`/api/conversas/${convId}/assumir`)).data;
  }

  async devolverConversa(convId: string): Promise<any> {
    return (await apiClient.post(`/api/conversas/${convId}/devolver`)).data;
  }

  async finalizarConversa(convId: string): Promise<any> {
    return (await apiClient.post(`/api/conversas/${convId}/finalizar`)).data;
  }
}
