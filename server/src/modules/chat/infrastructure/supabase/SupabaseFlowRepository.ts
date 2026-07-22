import { supabase } from '../../../../lib/supabase';
import { IFlowRepository, FlowNode, FlowEdge, ActionMessage, ActionApiCall } from '../../domain/repositories/IFlowRepository';

export class SupabaseFlowRepository implements IFlowRepository {
  async getDefaultFlowId(tenantId: string): Promise<string | null> {
    const { data } = await supabase
      .from('flows')
      .select('id')
      .eq('tenant_id', tenantId)
      .eq('is_active', true)
      .order('created_at', { ascending: true })
      .limit(1)
      .single();
    
    return data?.id || null;
  }

  async getRootNode(flowId: string): Promise<FlowNode | null> {
    const { data } = await supabase
      .from('flow_nodes')
      .select('*')
      .eq('flow_id', flowId)
      .eq('action_type', 'root')
      .limit(1)
      .single();

    if (!data) {
      console.error(`[SupabaseFlowRepository] Erro: Nó 'root' não encontrado para o fluxo ${flowId}`);
      return null;
    }
    return {
      id: data.id,
      flowId: data.flow_id,
      actionType: data.action_type as any,
      actionId: data.action_id,
    };
  }

  async getNode(nodeId: string): Promise<FlowNode | null> {
    const { data } = await supabase.from('flow_nodes').select('*').eq('id', nodeId).single();
    if (!data) return null;
    return {
      id: data.id,
      flowId: data.flow_id,
      actionType: data.action_type as any,
      actionId: data.action_id,
    };
  }

  async getEdges(nodeId: string): Promise<FlowEdge[]> {
    const { data } = await supabase.from('flow_edges').select('*').eq('source_node_id', nodeId);
    return (data || []).map(edge => ({
      id: edge.id,
      sourceNodeId: edge.source_node_id,
      targetNodeId: edge.target_node_id,
      conditionType: edge.condition_type as any,
      conditionValue: edge.condition_value,
    }));
  }

  async getActionMessage(actionId: string): Promise<ActionMessage | null> {
    const { data } = await supabase.from('action_messages').select('*').eq('id', actionId).single();
    if (!data) return null;
    return {
      id: data.id,
      text: data.text,
      mediaUrl: data.media_url,
    };
  }

  async getActionMenu(actionId: string): Promise<any | null> {
    const { data } = await supabase.from('action_menus').select('*').eq('id', actionId).single();
    if (!data) return null;
    return {
      id: data.id,
      headerText: data.header_text,
      bodyText: data.body_text,
      footerText: data.footer_text,
      options: data.options,
    };
  }

  async getActionApiCall(actionId: string): Promise<ActionApiCall | null> {
    const { data } = await supabase.from('action_api_calls').select('*').eq('id', actionId).single();
    if (!data) return null;
    return {
      id: data.id,
      url: data.url,
      method: data.method || 'POST',
      authToken: data.auth_token,
      bodyTemplate: data.body_template,
      captureInputAs: data.capture_input_as,
      responseMessage: data.response_message || 'Ação executada com sucesso!',
      errorMessage: data.error_message || 'Ocorreu um erro ao processar sua solicitação.',
    };
  }
}
