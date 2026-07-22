import { FastifyInstance } from 'fastify';
import { supabase } from '../lib/supabase';
import crypto from 'crypto';

export async function flowsRoutes(server: FastifyInstance) {

  // ── GET /api/flows ── Lista todos os fluxos do tenant ───────────────────────
  server.get('/flows', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const tenantId = (request.user as any).tenantId;
    try {
      const { data: flows, error } = await supabase
        .from('flows')
        .select('id, name, is_active, created_at')
        .eq('tenant_id', tenantId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      return reply.send(flows || []);
    } catch (error: any) {
      return reply.status(500).send({ message: 'Erro ao listar fluxos', error: error.message });
    }
  });

  // ── GET /api/flows/:id ── Retorna nós e arestas de um fluxo específico ──────
  server.get('/flows/:id', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const tenantId = (request.user as any).tenantId;
    const { id } = request.params as { id: string };

    try {
      const { data: flow } = await supabase
        .from('flows')
        .select('*')
        .eq('id', id)
        .eq('tenant_id', tenantId)
        .single();

      if (!flow) return reply.status(404).send({ message: 'Fluxo não encontrado.' });

      const { data: flowNodes } = await supabase.from('flow_nodes').select('*').eq('flow_id', flow.id);
      const { data: flowEdges } = await supabase.from('flow_edges').select('*').eq('flow_id', flow.id);

      const apiCallActionIds = (flowNodes || []).filter(n => n.action_type === 'action_api_calls').map(n => n.action_id).filter(Boolean);
      const messageActionIds = (flowNodes || []).filter(n => n.action_type === 'action_messages').map(n => n.action_id).filter(Boolean);
      const menuActionIds    = (flowNodes || []).filter(n => n.action_type === 'action_menus').map(n => n.action_id).filter(Boolean);

      const dummy = crypto.randomUUID();
      const [resMessages, resMenus, resApiCalls] = await Promise.all([
        supabase.from('action_messages').select('*').in('id', messageActionIds.length > 0 ? messageActionIds : [dummy]),
        supabase.from('action_menus').select('*').in('id', menuActionIds.length > 0 ? menuActionIds : [dummy]),
        supabase.from('action_api_calls').select('*').in('id', apiCallActionIds.length > 0 ? apiCallActionIds : [dummy]),
      ]);

      const nodes = (flowNodes || []).map(n => {
        let messageText = '', menuText = '', menuOptions: string[] = [];

        if (n.action_type === 'action_messages') {
          const a = (resMessages.data || []).find(a => a.id === n.action_id);
          if (a) messageText = a.text;
        } else if (n.action_type === 'action_menus') {
          const a = (resMenus.data || []).find(a => a.id === n.action_id);
          if (a) { menuText = a.body_text || ''; menuOptions = a.options || []; messageText = menuText + (menuOptions.length > 0 ? '\n\n' + menuOptions.map((o: string, i: number) => `${i + 1} - ${o}`).join('\n') : ''); }
        }

        let bg = '#3b82f6';
        if (n.action_type === 'action_menus') bg = '#8b5cf6';
        if (n.action_type === 'action_handoff') bg = '#f59e0b';
        if (n.action_type === 'action_google_calendar') bg = '#10b981';
        if (n.action_type === 'action_list_providers') bg = '#0ea5e9';
        if (n.action_type === 'action_api_calls') bg = '#ef4444';
        if (n.action_type === 'root') bg = '#22c55e';

        let apiCallData: any = {};
        if (n.action_type === 'action_api_calls') {
          const a = (resApiCalls.data || []).find(a => a.id === n.action_id);
          if (a) apiCallData = { apiUrl: a.url, apiMethod: a.method || 'POST', apiToken: a.auth_token || '', apiBodyTemplate: JSON.stringify(a.body_template || {}, null, 2), apiCaptureInputAs: a.capture_input_as || '', apiResponseMessage: a.response_message || '', apiErrorMessage: a.error_message || '' };
        }

        return {
          id: n.id,
          position: { x: n.position_x || 0, y: n.position_y || 0 },
          data: { label: n.name || n.action_type, actionType: n.action_type, actionId: n.action_id, messageText, menuText, menuOptions, ...apiCallData },
          style: { background: bg, color: 'white', borderRadius: '8px', border: 'none', width: 250, padding: 10 }
        };
      });

      const edges = (flowEdges || []).map(e => ({
        id: e.id, source: e.source_node_id, target: e.target_node_id, animated: true,
        label: e.condition_type === 'DEFAULT' ? 'Fallback (Padrão)' : `Se: ${e.condition_value}`,
        data: { conditionType: e.condition_type, conditionValue: e.condition_value }
      }));

      return reply.send({ id: flow.id, name: flow.name, isActive: flow.is_active, nodes, edges });
    } catch (error: any) {
      return reply.status(500).send({ message: 'Erro ao buscar fluxo', error: error.message });
    }
  });

  // ── POST /api/flows ── Cria um novo fluxo vazio ──────────────────────────────
  server.post('/flows', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const tenantId = (request.user as any).tenantId;
    const body = request.body as any;

    try {
      const flowId = crypto.randomUUID();
      const rootNodeId = crypto.randomUUID();

      await supabase.from('flows').insert({
        id: flowId,
        tenant_id: tenantId,
        name: body.name || 'Novo Fluxo',
        is_active: false
      }).throwOnError();

      // Cria nó root padrão
      await supabase.from('flow_nodes').insert({
        id: rootNodeId,
        flow_id: flowId,
        name: 'Início do Fluxo',
        action_type: 'root',
        action_id: null,
        position_x: 250,
        position_y: 5
      }).throwOnError();

      return reply.status(201).send({ message: 'Fluxo criado com sucesso!', flowId });
    } catch (error: any) {
      return reply.status(500).send({ message: 'Erro ao criar fluxo', error: error.message });
    }
  });

  // ── PUT /api/flows/:id ── Salva nós e arestas de um fluxo ───────────────────
  server.put('/flows/:id', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const tenantId = (request.user as any).tenantId;
    const { id: flowId } = request.params as { id: string };
    const body = request.body as any;

    try {
      // Verifica se o fluxo pertence ao tenant
      const { data: existingFlow } = await supabase.from('flows').select('id').eq('id', flowId).eq('tenant_id', tenantId).single();
      if (!existingFlow) return reply.status(404).send({ message: 'Fluxo não encontrado.' });

      // Atualiza o nome se fornecido
      if (body.name) {
        await supabase.from('flows').update({ name: body.name }).eq('id', flowId).throwOnError();
      }

      const idMap: Record<string, string> = {};

      for (const node of body.nodes) {
        const isExistingNode = node.id.length > 30;
        const dbNodeId = isExistingNode ? node.id : crypto.randomUUID();
        idMap[node.id] = dbNodeId;

        let actionId = node.data.actionId;
        if (!actionId && ['action_messages', 'action_menus', 'action_api_calls'].includes(node.data.actionType)) {
          actionId = crypto.randomUUID();
        }

        if (node.data.actionType === 'action_messages') {
          await supabase.from('action_messages').upsert({ id: actionId, text: node.data.messageText || 'Sem mensagem' }).throwOnError();
        } else if (node.data.actionType === 'action_menus') {
          await supabase.from('action_menus').upsert({ id: actionId, body_text: node.data.menuText || node.data.messageText?.split('\n\n')[0] || 'Escolha:', options: node.data.menuOptions || [] }).throwOnError();
        } else if (node.data.actionType === 'action_api_calls') {
          let bodyTemplate = {};
          try { bodyTemplate = JSON.parse(node.data.apiBodyTemplate || '{}'); } catch {}
          await supabase.from('action_api_calls').upsert({ id: actionId, url: node.data.apiUrl || '', method: node.data.apiMethod || 'POST', auth_token: node.data.apiToken || null, body_template: bodyTemplate, capture_input_as: node.data.apiCaptureInputAs || null, response_message: node.data.apiResponseMessage || 'Ação executada!', error_message: node.data.apiErrorMessage || 'Erro ao executar.' }).throwOnError();
        }

        await supabase.from('flow_nodes').upsert({ id: dbNodeId, flow_id: flowId, name: node.data.label || 'Nó', action_type: node.data.actionType || 'action_messages', action_id: actionId || null, position_x: node.position.x, position_y: node.position.y }).throwOnError();
      }

      // Remove nós excluídos
      await supabase.from('flow_nodes').delete().eq('flow_id', flowId).not('id', 'in', `(${body.nodes.map((n: any) => idMap[n.id]).join(',')})`);

      // Recria edges
      await supabase.from('flow_edges').delete().eq('flow_id', flowId);
      for (const edge of body.edges) {
        const sourceId = idMap[edge.source] || edge.source;
        const targetId = idMap[edge.target] || edge.target;
        await supabase.from('flow_edges').insert({ id: crypto.randomUUID(), flow_id: flowId, source_node_id: sourceId, target_node_id: targetId, condition_type: edge.data?.conditionType || 'DEFAULT', condition_value: edge.data?.conditionValue || null }).throwOnError();
      }

      return reply.status(200).send({ message: 'Fluxo salvo com sucesso!', flowId });
    } catch (error: any) {
      return reply.status(500).send({ message: 'Erro ao salvar fluxo', error: error.message || JSON.stringify(error) });
    }
  });

  // ── PATCH /api/flows/:id/activate ── Define o fluxo ativo do bot ────────────
  server.patch('/flows/:id/activate', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const tenantId = (request.user as any).tenantId;
    const { id: flowId } = request.params as { id: string };

    try {
      // Desativa todos os fluxos do tenant
      await supabase.from('flows').update({ is_active: false }).eq('tenant_id', tenantId).throwOnError();
      // Ativa o selecionado
      await supabase.from('flows').update({ is_active: true }).eq('id', flowId).eq('tenant_id', tenantId).throwOnError();
      return reply.send({ message: 'Fluxo ativado com sucesso!' });
    } catch (error: any) {
      return reply.status(500).send({ message: 'Erro ao ativar fluxo', error: error.message });
    }
  });

  // ── DELETE /api/flows/:id ── Deleta um fluxo ─────────────────────────────────
  server.delete('/flows/:id', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const tenantId = (request.user as any).tenantId;
    const { id: flowId } = request.params as { id: string };

    try {
      await supabase.from('flow_edges').delete().eq('flow_id', flowId);
      await supabase.from('flow_nodes').delete().eq('flow_id', flowId);
      await supabase.from('flows').delete().eq('id', flowId).eq('tenant_id', tenantId).throwOnError();
      return reply.send({ message: 'Fluxo excluído com sucesso!' });
    } catch (error: any) {
      return reply.status(500).send({ message: 'Erro ao excluir fluxo', error: error.message });
    }
  });

  // ── POST /api/flows/:id/trigger ── Disparo Ativo de Fluxo ────────────────────
  server.post('/flows/:id/trigger', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const tenantId = (request.user as any).tenantId;
    const { id: flowId } = request.params as { id: string };
    const { whatsapp, contextData } = request.body as { whatsapp: string; contextData?: any };

    if (!whatsapp) return reply.status(400).send({ message: 'O número de whatsapp é obrigatório.' });

    try {
      // Importa dinamicamente para evitar ciclo de dependência se houver
      const { WhatsAppService } = await import('../services/WhatsAppService');
      const { FlowEngine } = await import('../modules/chat/application/services/FlowEngine');
      const { SupabaseFlowRepository } = await import('../modules/chat/infrastructure/supabase/SupabaseFlowRepository');
      const { SupabaseConversationRepository } = await import('../modules/chat/infrastructure/supabase/SupabaseConversationRepository');

      // Busca o phoneNumberId associado ao tenant (simplificado, pega o primeiro)
      const { data: phoneRow } = await supabase.from('phone_numbers').select('phone_id').eq('tenant_id', tenantId).limit(1).single();
      const phoneNumberId = phoneRow?.phone_id || process.env.WHATSAPP_PHONE_NUMBER_ID || '';

      const wpService = new WhatsAppService(tenantId, phoneNumberId);
      const conversation = await wpService.findOrCreateConversation(whatsapp);

      const flowEngine = new FlowEngine(new SupabaseFlowRepository(), new SupabaseConversationRepository(), wpService);
      
      await flowEngine.startFlowProgrammatically(conversation.id, tenantId, flowId, contextData);

      return reply.send({ message: 'Fluxo acionado com sucesso!', conversationId: conversation.id });
    } catch (error: any) {
      console.error('[TriggerFlow] Erro:', error);
      return reply.status(500).send({ message: 'Erro ao acionar fluxo', error: error.message });
    }
  });
}

