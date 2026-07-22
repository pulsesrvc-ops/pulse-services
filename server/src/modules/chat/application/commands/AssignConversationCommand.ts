import { IConversationRepository } from '../../domain/repositories/IConversationRepository';

export interface AssignConversationDTO {
  tenantId: string;
  conversationId: string;
  agentId: string;
}

export class AssignConversationCommand {
  constructor(private conversationRepo: IConversationRepository) {}

  async execute(dto: AssignConversationDTO): Promise<void> {
    // 1. Busca a Entidade (Domain) com segurança por tenant
    const conversation = await this.conversationRepo.findById(dto.conversationId, dto.tenantId);
    
    if (!conversation) {
      throw new Error('Conversa não encontrada ou não pertence a esta empresa.');
    }

    // 2. Executa a regra de negócio na Entidade
    conversation.assignToAgent(dto.agentId);

    // 3. Persiste as mudanças
    await this.conversationRepo.save(conversation);
  }
}
