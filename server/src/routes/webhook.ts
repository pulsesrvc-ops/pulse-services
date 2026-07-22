import { FastifyInstance } from 'fastify';
import { WhatsAppService } from '../services/WhatsAppService';
import { config } from '../config';
import { supabase } from '../lib/supabase';

export async function webhookRoutes(server: FastifyInstance) {
  // GET /webhook — verificação do webhook pela Meta
  server.get('/webhook', async (request, reply) => {
    const query = request.query as any;
    const mode = query['hub.mode'];
    const token = query['hub.verify_token'];
    const challenge = query['hub.challenge'];

    if (mode === 'subscribe' && token === config.verifyToken) {
      console.log('Webhook verificado com sucesso.');
      return reply.status(200).send(challenge);
    }
    return reply.status(403).send('Forbidden');
  });

  // POST /webhook — recebimento de mensagens
  server.post('/webhook', async (request, reply) => {
    const data = request.body as any;

    console.log('=== WEBHOOK RECEBIDO ===');
    console.log(JSON.stringify(data, null, 2));

    if (data?.object === 'whatsapp_business_account') {
      for (const entry of data.entry || []) {
        for (const change of entry.changes || []) {
          const value = change.value || {};
          const phoneNumberId = value.metadata?.phone_number_id;

          if (!phoneNumberId) continue;

          // Descobre de qual Tenant é este número (Multi-Tenant)
          const { data: phoneConfig } = await supabase
            .from('phone_numbers')
            .select('tenant_id')
            .eq('phone_id', phoneNumberId)
            .single();

          if (!phoneConfig?.tenant_id) {
            console.error(`Webhook ignorado: Número ${phoneNumberId} não está associado a nenhum Tenant.`);
            continue;
          }

          // IGNORA se for apenas status (delivered, read, sent) para não processar 2x ou dar erro
          if (!value.messages) {
            return reply.status(200).send({ status: 'status_update_ignored' });
          }

          console.log(`Tenant identificado: ${phoneConfig.tenant_id}. Processando mensagens...`);
          const service = new WhatsAppService(phoneNumberId, phoneConfig.tenant_id);

          for (const message of value.messages || []) {
            const senderPhone: string = message.from;
            const messageType: string = message.type;
            const messageContent = message[messageType] || {};

            // Processa em background sem bloquear a resposta ao Meta
            service
              .processIncomingMessage(senderPhone, messageType, messageContent)
              .catch((err) => console.error('Erro ao processar mensagem:', err));
          }
        }
      }
    }

    return reply.status(200).send({ status: 'success' });
  });
}
