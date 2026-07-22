import { useEffect } from 'react';
import { supabase } from '@/shared/lib/supabase';

/**
 * Hook de tempo real via Supabase Realtime (PostgreSQL Changes).
 * Interface idêntica ao antigo useSocket — sem alterações em use-chat.ts.
 *
 * Mapeamento de eventos:
 *   INSERT em messages      → 'nova_mensagem'
 *   UPDATE em conversations → 'conversa_atualizada'
 */
export function useSocket(events: Record<string, (data: any) => void>) {
  useEffect(() => {
    const channel = supabase
      .channel('chat-realtime')
      // Nova mensagem
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          const handler = events['nova_mensagem'];
          if (!handler) return;
          const row = payload.new as any;
          handler({
            conversationId: row.conversation_id,
            message: {
              id: row.id,
              text: row.content,
              content: row.content,
              sender: row.sender,
              type: row.type,
              timestamp: row.timestamp,
              time: new Date(row.timestamp).toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit',
              }),
              fileName: row.file_name,
            },
          });
        }
      )
      // Conversa atualizada (status, agentId, tag)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'conversations' },
        (payload) => {
          const handler = events['conversa_atualizada'];
          if (!handler) return;
          const row = payload.new as any;
          handler({
            conversationId: row.id,
            updates: {
              status: row.status,
              agentId: row.agent_id,
              tag: row.tag,
            },
          });
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') console.log('✅ Supabase Realtime conectado');
      });

    return () => {
      supabase.removeChannel(channel);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
