import { Entity } from '../../../../shared/core/Entity';

interface ConversationProps {
  tenantId: string;
  accountId: string;
  clientPhone: string;
  clientName: string | null;
  status: 'IA' | 'FILA' | 'HUMANO' | 'CLOSED';
  tag: string;
  agentId: string | null;
  activeFlowId?: string | null;
  currentNodeId?: string | null;
  contextData?: Record<string, any>; // <-- Memória da conversa (ex: qual provedor foi escolhido)
  createdAt?: Date;
  updatedAt?: Date;
}

export class Conversation extends Entity<ConversationProps> {
  private constructor(props: ConversationProps, id?: string) {
    super(props, id);
  }

  public static create(props: ConversationProps, id?: string): Conversation {
    return new Conversation({
      ...props,
      activeFlowId: props.activeFlowId || null,
      currentNodeId: props.currentNodeId || null,
      contextData: props.contextData || {},
      createdAt: props.createdAt || new Date(),
      updatedAt: props.updatedAt || new Date(),
    }, id);
  }

  public assignToAgent(agentId: string): void {
    if (this.props.status === 'CLOSED') {
      throw new Error('Não é possível assumir uma conversa encerrada.');
    }
    this.props.status = 'HUMANO';
    this.props.agentId = agentId;
    this.updateTimestamp();
  }

  public returnToQueue(): void {
    if (this.props.status === 'CLOSED') {
      throw new Error('Não é possível devolver uma conversa encerrada.');
    }
    this.props.status = 'FILA';
    this.props.agentId = null;
    this.updateTimestamp();
  }

  public close(): void {
    this.props.status = 'CLOSED';
    this.updateTimestamp();
  }

  public changeTag(newTag: string): void {
    this.props.tag = newTag;
    this.updateTimestamp();
  }

  private updateTimestamp(): void {
    this.props.updatedAt = new Date();
  }

  // Getters para facilitar o acesso sem expor 'props' diretamente o tempo todo
  get tenantId() { return this.props.tenantId; }
  get accountId() { return this.props.accountId; }
  get clientPhone() { return this.props.clientPhone; }
  get status() { return this.props.status; }
  get tag() { return this.props.tag; }
  get agentId() { return this.props.agentId; }
  get activeFlowId() { return this.props.activeFlowId; }
  get currentNodeId() { return this.props.currentNodeId; }
  get contextData() { return this.props.contextData; }

  public updateContext(key: string, value: any): void {
    if (!this.props.contextData) {
      this.props.contextData = {};
    }
    this.props.contextData[key] = value;
    this.updateTimestamp();
  }
}
