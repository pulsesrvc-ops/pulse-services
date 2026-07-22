import { supabase } from '../../../../lib/supabase';
import { Conversation } from '../../domain/entities/Conversation';
import { IConversationRepository } from '../../domain/repositories/IConversationRepository';

export class SupabaseConversationRepository implements IConversationRepository {
  async findById(id: string, tenantId: string): Promise<Conversation | null> {
    const { data, error } = await supabase
      .from('conversations')
      .select('*')
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .single();

    if (error || !data) return null;

    return Conversation.create({
      tenantId: data.tenant_id,
      accountId: data.account_id,
      clientPhone: data.client_phone,
      clientName: data.client_name,
      status: data.status,
      tag: data.tag,
      agentId: data.agent_id,
      activeFlowId: data.active_flow_id,
      currentNodeId: data.current_node_id,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    }, data.id);
  }

  async save(conversation: Conversation): Promise<void> {
    const payload = {
      tenant_id: conversation.tenantId,
      account_id: conversation.accountId,
      client_phone: conversation.clientPhone,
      client_name: conversation.props.clientName,
      status: conversation.status,
      tag: conversation.tag,
      agent_id: conversation.agentId,
      active_flow_id: conversation.activeFlowId,
      current_node_id: conversation.currentNodeId,
      updated_at: conversation.props.updatedAt?.toISOString(),
    };

    const { error } = await supabase
      .from('conversations')
      .update(payload)
      .eq('id', conversation.id)
      .eq('tenant_id', conversation.tenantId);

    if (error) {
      throw new Error(`Erro ao salvar conversa: ${error.message}`);
    }
  }
}
