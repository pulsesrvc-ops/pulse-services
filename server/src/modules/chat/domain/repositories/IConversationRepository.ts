import { Conversation } from '../entities/Conversation';

export interface IConversationRepository {
  findById(id: string, tenantId: string): Promise<Conversation | null>;
  save(conversation: Conversation): Promise<void>;
  // Métodos de busca adicionais ficariam aqui...
}
