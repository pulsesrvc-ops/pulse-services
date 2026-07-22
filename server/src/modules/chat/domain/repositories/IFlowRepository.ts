export interface FlowNode {
  id: string;
  flowId: string;
  actionType: 'root' | 'action_messages' | 'action_api_calls' | 'action_menus' | 'action_handoff' | 'action_google_calendar' | 'action_list_providers';
  actionId: string;
}

export interface ActionApiCall {
  id: string;
  url: string;
  method: 'GET' | 'POST' | 'PUT' | 'PATCH';
  authToken?: string;
  bodyTemplate?: Record<string, any>;
  captureInputAs?: string;    // Se definido, salva o input do usuário nesta variável antes de chamar a API
  responseMessage: string;    // Mensagem enviada ao usuário após sucesso (suporta {{campo}} da resposta)
  errorMessage: string;       // Mensagem enviada ao usuário em caso de erro
}

export interface ActionMessage {
  id: string;
  text: string;
  mediaUrl?: string;
}

export interface FlowEdge {
  id: string;
  sourceNodeId: string;
  targetNodeId: string;
  conditionType: 'DEFAULT' | 'EQUALS' | 'CONTAINS' | 'REGEX';
  conditionValue?: string;
}

export interface ActionMenu {
  id: string;
  headerText?: string;
  bodyText: string;
  footerText?: string;
  options: string[];
}

export interface IFlowRepository {
  getDefaultFlowId(tenantId: string): Promise<string | null>;
  getRootNode(flowId: string): Promise<FlowNode | null>;
  getNode(nodeId: string): Promise<FlowNode | null>;
  getEdges(nodeId: string): Promise<FlowEdge[]>;
  getActionMessage(actionId: string): Promise<ActionMessage | null>;
  getActionMenu(actionId: string): Promise<ActionMenu | null>;
  getActionApiCall(actionId: string): Promise<ActionApiCall | null>;
}
