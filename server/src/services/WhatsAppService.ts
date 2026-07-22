import axios from 'axios';
import { supabase } from '../lib/supabase';
import { config } from '../config';
import { FlowEngine } from '../modules/chat/application/services/FlowEngine';
import { SupabaseFlowRepository } from '../modules/chat/infrastructure/supabase/SupabaseFlowRepository';
import { SupabaseConversationRepository } from '../modules/chat/infrastructure/supabase/SupabaseConversationRepository';

/**
 * WhatsAppService — porta fiel do message_handler.py para TypeScript.
 * Em vez de socketio.emit, insere nas tabelas do Supabase.
 * O Supabase Realtime faz o broadcast para o frontend automaticamente.
 */
export class WhatsAppService {
  private phoneNumberId: string;
  private tenantId: string;
  private accessToken: string;

  constructor(phoneNumberId: string, tenantId: string) {
    this.phoneNumberId = phoneNumberId;
    this.tenantId = tenantId;
    this.accessToken = config.whatsappAccessToken;
  }

  // ── Media Helpers ─────────────────────────────────────────────────────────

  async getMediaUrlAndType(mediaId: string): Promise<{ url: string | null; mimeType: string }> {
    try {
      const res = await axios.get(`https://graph.facebook.com/v20.0/${mediaId}`, {
        headers: { Authorization: `Bearer ${this.accessToken}` },
      });
      return { url: res.data.url, mimeType: res.data.mime_type || 'application/octet-stream' };
    } catch (e) {
      console.error(`Erro ao buscar URL da mídia ${mediaId}:`, e);
      return { url: null, mimeType: 'application/octet-stream' };
    }
  }

  async downloadAndUploadMedia(mediaUrl: string, mediaId: string, mimeType: string): Promise<string | null> {
    try {
      const ext = mimeType.split('/')[1] || 'bin';
      const filePath = `whatsapp/${mediaId}.${ext}`;

      const response = await axios.get(mediaUrl, {
        headers: { Authorization: `Bearer ${this.accessToken}` },
        responseType: 'arraybuffer',
      });

      const buffer = Buffer.from(response.data);

      const { error } = await supabase.storage
        .from('media')
        .upload(filePath, buffer, { contentType: mimeType, upsert: true });

      if (error) {
        console.error('Erro ao fazer upload para Supabase Storage:', error.message);
        return null;
      }

      const { data } = supabase.storage.from('media').getPublicUrl(filePath);
      return data.publicUrl;
    } catch (e) {
      console.error('Erro ao baixar/upload de mídia:', e);
      return null;
    }
  }

  // ── Conversation Management ───────────────────────────────────────────────

  async findOrCreateConversation(senderPhone: string): Promise<any> {
    // Busca conversa ativa
    const { data: existing } = await supabase
      .from('conversations')
      .select('*')
      .eq('client_phone', senderPhone)
      .eq('account_id', this.phoneNumberId)
      .eq('tenant_id', this.tenantId)
      .neq('status', 'CLOSED')
      .single();

    if (existing) {
      console.log(`[WhatsAppService] Conversa ativa encontrada: ${existing.id}`);
      return existing;
    }

    console.log(`[WhatsAppService] Nenhuma conversa ativa para ${senderPhone}. Criando nova...`);
    // Verifica configuração do número para definir status inicial
    const { data: phoneConfig } = await supabase
      .from('phone_numbers')
      .select('ai_enabled, default_tag')
      .eq('phone_id', this.phoneNumberId)
      .eq('tenant_id', this.tenantId)
      .single();

    const isAiEnabled = phoneConfig?.ai_enabled ?? true;
    const defaultTag = phoneConfig?.default_tag ?? 'Geral';
    const initialStatus = isAiEnabled ? 'IA' : 'FILA';

    console.log(`[WhatsAppService] Configurando nova conversa: Status=${initialStatus}, Tag=${defaultTag}`);

    const { data: newConvo, error } = await supabase
      .from('conversations')
      .insert({
        tenant_id: this.tenantId,
        account_id: this.phoneNumberId,
        client_phone: senderPhone,
        client_name: `Cliente ${senderPhone}`,
        status: initialStatus,
        tag: defaultTag,
      })
      .select()
      .single();

    if (error) {
      console.error(`[WhatsAppService] ERRO ao criar conversa no Supabase:`, error.message);
      throw new Error(`Erro ao criar conversa: ${error.message}`);
    }

    console.log(`[WhatsAppService] Nova conversa criada: ${newConvo.id}`);
    return newConvo;
  }

  // ── Message Processing (port of process_incoming_message) ─────────────────

  async processIncomingMessage(
    senderPhone: string,
    messageType: string,
    messageContent: any
  ): Promise<void> {
    console.log(`[WhatsAppService] Buscando conversa para ${senderPhone}...`);
    const conversation = await this.findOrCreateConversation(senderPhone);
    console.log(`[WhatsAppService] Conversa resolvida: ${conversation.id}. Salvando mensagem do cliente...`);

    let messageText: string | null = null;
    let publicMediaUrl: string | null = null;
    let fileName: string | null = null;
    let internalType = messageType;

    if (messageType === 'text') {
      messageText = messageContent.body || '[Mensagem de texto vazia]';
    } else if (['image', 'document', 'audio', 'video'].includes(messageType)) {
      // ... (mídia omitida para brevidade no log, mas mantida no código)
      const mediaId = messageContent.id;
      if (!mediaId) {
        messageText = `[${messageType} recebido sem ID]`;
      } else {
        const { url, mimeType } = await this.getMediaUrlAndType(mediaId);
        if (url) {
          publicMediaUrl = await this.downloadAndUploadMedia(url, mediaId, mimeType);
          messageText = messageContent.caption || `[${messageType} Recebido]`;
          if (messageType === 'document') {
            const ext = mimeType.split('/')[1] || 'bin';
            fileName = messageContent.filename || `${mediaId}.${ext}`;
          }
        } else {
          messageText = '[Erro ao obter mídia]';
        }
      }
    } else {
      messageText = `[${messageType} não suportado]`;
    }

    // Salva mensagem do cliente
    const { data: savedMessage, error: saveErr } = await supabase
      .from('messages')
      .insert({
        conversation_id: conversation.id,
        sender: 'client',
        type: internalType,
        content: publicMediaUrl || messageText,
        file_name: fileName,
      })
      .select()
      .single();

    if (saveErr) {
      console.error(`[WhatsAppService] ERRO ao salvar mensagem no Supabase:`, saveErr.message);
    } else {
      console.log(`[WhatsAppService] Mensagem do cliente salva: ${savedMessage.id}`);
    }

    // Atualiza updated_at da conversa
    await supabase
      .from('conversations')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', conversation.id);

    // Verifica se IA deve responder
    const { data: updatedConv } = await supabase
      .from('conversations')
      .select('status')
      .eq('id', conversation.id)
      .single();

    console.log(`[WhatsAppService] Status atual da conversa: ${updatedConv?.status}. MessageText: ${messageText}`);

    if (updatedConv?.status === 'IA' && messageText) {
      console.log(`[WhatsAppService]...`);
      const flowRepo = new SupabaseFlowRepository();
      const convRepo = new SupabaseConversationRepository();
      const flowEngine = new FlowEngine(flowRepo, convRepo, this);
      
      await flowEngine.processMessage(conversation.id, this.tenantId, messageText);
    } else {
      console.log(`[WhatsAppService] IA não acionada (Status !== 'IA' ou sem texto).`);
    }
  }

  // ── Sending ───────────────────────────────────────────────────────────────

  async sendTextMessage(phoneNumber: string, text: string): Promise<void> {
    const url = `https://graph.facebook.com/v20.0/${this.phoneNumberId}/messages`;
    try {
      await axios.post(
        url,
        {
          messaging_product: 'whatsapp',
          to: phoneNumber,
          type: 'text',
          text: { body: text },
        },
        { headers: { Authorization: `Bearer ${this.accessToken}`, 'Content-Type': 'application/json' } }
      );
      console.log(`[${this.phoneNumberId}] Mensagem enviada para ${phoneNumber}`);
    } catch (e: any) {
      console.error(`[${this.phoneNumberId}] Erro ao enviar mensagem:`, e?.response?.data || e.message);
    }
  }

  async sendAndLogMessage(
    conversationId: string,
    phoneNumber: string,
    text: string,
    senderType = 'ia'
  ): Promise<void> {
    // 1. Envia para o WhatsApp
    await this.sendTextMessage(phoneNumber, text);

    // 2. Insere no Supabase — Realtime faz o broadcast para o frontend automaticamente
    await supabase.from('messages').insert({
      conversation_id: conversationId,
      sender: senderType,
      type: 'text',
      content: text,
    });

    // 3. Atualiza updated_at da conversa
    await supabase
      .from('conversations')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', conversationId);
  }
}
