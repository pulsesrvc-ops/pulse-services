import { FastifyInstance } from 'fastify';
import { supabase } from '../lib/supabase';
import { WhatsAppService } from '../services/WhatsAppService';

export async function conversationsRoutes(server: FastifyInstance) {
  // GET /api/conversas
  server.get('/conversas', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const { numeroId, status } = request.query as any;
    const tenantId = (request.user as any).tenantId;

    let query = supabase
      .from('conversations')
      .select('*, messages(*)')
      .eq('tenant_id', tenantId)
      .order('created_at', { ascending: false });

    if (numeroId) query = query.eq('account_id', numeroId);

    if (status === 'closed') {
      query = query.eq('status', 'CLOSED');
    } else {
      query = query.neq('status', 'CLOSED');
    }

    const { data, error } = await query;
    if (error) return reply.status(500).send({ message: error.message });

    // Map snake_case to camelCase to match existing frontend contract
    const mapped = (data || []).map((c: any) => ({
      id: c.id,
      clientName: c.client_name,
      clientPhone: c.client_phone,
      accountId: c.account_id,
      status: c.status,
      tag: c.tag,
      agentId: c.agent_id,
      createdAt: c.created_at,
      updatedAt: c.updated_at,
      messages: (c.messages || [])
        .sort((a: any, b: any) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
        .map((m: any) => ({
          id: m.id,
          text: m.content,
          content: m.content,
          sender: m.sender,
          type: m.type,
          timestamp: m.timestamp,
          time: new Date(m.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
          fileName: m.file_name,
        })),
    }));

    return reply.send(mapped);
  });

  // POST /api/conversas/:convId/assumir
  server.post('/conversas/:convId/assumir', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const { convId } = request.params as any;
    const agentId = (request.user as any).sub;
    const tenantId = (request.user as any).tenantId;

    const { data, error } = await supabase
      .from('conversations')
      .update({ status: 'HUMANO', agent_id: agentId, updated_at: new Date().toISOString() })
      .eq('id', convId)
      .eq('tenant_id', tenantId)
      .select()
      .single();

    if (error) return reply.status(404).send({ message: 'Conversa não encontrada ou acesso negado' });
    return reply.send({ ...data, agentId: data.agent_id, status: data.status });
  });

  // POST /api/conversas/:convId/enviar
  server.post('/conversas/:convId/enviar', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const { convId } = request.params as any;
    const { text } = request.body as any;
    const agentId = (request.user as any).sub;
    const tenantId = (request.user as any).tenantId;

    const { data: conv } = await supabase
      .from('conversations')
      .select('client_phone, account_id')
      .eq('id', convId)
      .eq('tenant_id', tenantId)
      .single();

    if (!conv) return reply.status(404).send({ message: 'Conversa não encontrada ou acesso negado' });

    const whatsapp = new WhatsAppService(conv.account_id, tenantId); // Necessita atualizar WhatsAppService
    await whatsapp.sendAndLogMessage(convId, conv.client_phone, text, agentId);

    return reply.send({ message: 'Enviado' });
  });

  // POST /api/conversas/:convId/change_tag
  server.post('/conversas/:convId/change_tag', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const { convId } = request.params as any;
    const { new_tag } = request.body as any;
    const tenantId = (request.user as any).tenantId;

    const { data, error } = await supabase
      .from('conversations')
      .update({ tag: new_tag, updated_at: new Date().toISOString() })
      .eq('id', convId)
      .eq('tenant_id', tenantId)
      .select()
      .single();

    if (error) return reply.status(404).send({ message: 'Conversa não encontrada ou acesso negado' });
    return reply.send(data);
  });

  // POST /api/conversas/:convId/devolver
  server.post('/conversas/:convId/devolver', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const { convId } = request.params as any;
    const tenantId = (request.user as any).tenantId;

    const { data, error } = await supabase
      .from('conversations')
      .update({ status: 'FILA', agent_id: null, updated_at: new Date().toISOString() })
      .eq('id', convId)
      .eq('tenant_id', tenantId)
      .select()
      .single();

    if (error) return reply.status(404).send({ message: 'Conversa não encontrada ou acesso negado' });
    return reply.send(data);
  });

  // POST /api/conversas/:convId/finalizar
  server.post('/conversas/:convId/finalizar', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const { convId } = request.params as any;
    const tenantId = (request.user as any).tenantId;

    const { data, error } = await supabase
      .from('conversations')
      .update({ status: 'CLOSED', updated_at: new Date().toISOString() })
      .eq('id', convId)
      .eq('tenant_id', tenantId)
      .select()
      .single();

    if (error) return reply.status(404).send({ message: 'Conversa não encontrada ou acesso negado' });
    return reply.send(data);
  });
}
