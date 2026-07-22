/**
 * Definições de domínio para o módulo de Chat.
 * Conceito DDD: Alinhado com as entidades do backend.
 */

export type ChatStatus = 'IA' | 'FILA' | 'HUMANO' | 'CLOSED';

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot' | 'agent';
  timestamp: string;
  type: 'text' | 'image' | 'audio' | 'document';
  mediaUrl?: string;
}

export interface Conversation {
  id: string;
  contactName: string;
  lastMessage: string;
  timestamp: string;
  status: ChatStatus;
  unreadCount: number;
  phoneId: string;
}

export interface PhoneNumber {
  id: string;
  display_phone_number: string;
  verified_name: string;
}
