import { useState, useEffect, useCallback, useMemo } from 'react';
import { Conversation, Message, PhoneNumber, ChatStatus } from '../domain/chat.types';
import { FlaskChatRepository } from '../infrastructure/flask-chat.repository';
import { useSocket } from '@/shared/hooks/use-socket';

const repository = new FlaskChatRepository();

/**
 * Hook de Aplicação para gestão de conversas WhatsApp.
 * Coordena API (Repository) e Tempo Real (Socket).
 */
export function useChat() {
  const [phones, setPhones] = useState<PhoneNumber[]>([]);
  const [selectedPhone, setSelectedPhone] = useState<string>('');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedChat, setSelectedChat] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<ChatStatus>('IA');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Busca lista de números de telefone ao carregar
  useEffect(() => {
    setLoading(true);
    repository.getPhoneNumbers()
      .then(data => {
        setPhones(data);
        if (data.length > 0) setSelectedPhone(data[0].id);
      })
      .catch(err => {
        console.error("Erro ao buscar telefones:", err);
        setError("Não foi possível carregar os números de telefone.");
      })
      .finally(() => setLoading(false));
  }, []);

  // Busca conversas quando o telefone ou status muda
  const fetchConversations = useCallback(async () => {
    if (!selectedPhone) return;
    try {
      const data = await repository.getConversations(selectedPhone, status);
      // Filtra no frontend pois o backend retorna todos os ativos de uma vez
      const filtered = status === 'CLOSED' ? data : data.filter(c => c.status === status);
      setConversations(filtered);
    } catch (err) {
      console.error("Erro ao buscar conversas:", err);
    }
  }, [selectedPhone, status]);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  // Atualiza as mensagens quando seleciona um chat
  useEffect(() => {
    if (selectedChat) {
      setMessages((selectedChat as any).messages || []);
    } else {
      setMessages([]);
    }
  }, [selectedChat]);

  // Escuta atualizações via Socket.io
  const socketEvents = useMemo(() => ({
    'nova_mensagem': (data: any) => {
      // Se a mensagem for do chat aberto, adiciona na lista
      if (selectedChat && data.conversationId === selectedChat.id) {
        setMessages(prev => [...prev, data.message]);
      }
      fetchConversations();
    },
    'conversa_atualizada': (data: any) => {
      if (selectedChat && data.conversationId === selectedChat.id) {
        setSelectedChat(prev => prev ? { ...prev, ...data.updates } : null);
      }
      fetchConversations();
    }
  }), [selectedChat, fetchConversations]);

  useSocket(socketEvents);

  const sendMessage = async (text: string) => {
    if (!selectedChat) return;
    await repository.sendMessage(selectedChat.id, text);
  };

  const assumir = async () => {
    if (!selectedChat) return;
    const updated = await repository.assumirConversa(selectedChat.id);
    setSelectedChat(prev => prev ? { ...prev, ...updated } : null);
    setStatus('HUMANO');
    fetchConversations();
  };

  const devolver = async () => {
    if (!selectedChat) return;
    await repository.devolverConversa(selectedChat.id);
    setSelectedChat(null);
    fetchConversations();
  };

  const finalizar = async () => {
    if (!selectedChat) return;
    await repository.finalizarConversa(selectedChat.id);
    setSelectedChat(null);
    fetchConversations();
  };

  return {
    phones,
    selectedPhone,
    setSelectedPhone,
    conversations,
    selectedChat,
    setSelectedChat,
    messages,
    status,
    setStatus,
    sendMessage,
    assumir,
    devolver,
    finalizar,
    refresh: fetchConversations,
    loading,
    error
  };
}
