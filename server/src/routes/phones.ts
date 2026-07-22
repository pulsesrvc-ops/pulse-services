import { FastifyInstance } from 'fastify';
import { supabase } from '../lib/supabase';

export async function phonesRoutes(server: FastifyInstance) {
  // GET /api/numeros
  server.get('/numeros', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const tenantId = (request.user as any).tenantId;

    const { data, error } = await supabase
      .from('phone_numbers')
      .select('*')
      .eq('tenant_id', tenantId);

    if (error) return reply.status(500).send({ message: error.message });
    return reply.send(data);
  });

  // POST /api/numeros/:phoneId/toggle_ai
  server.post(
    '/numeros/:phoneId/toggle_ai',
    { preHandler: [(server as any).supervisorOnly] },
    async (request, reply) => {
      const { phoneId } = request.params as any;

      const { data: phone, error: findError } = await supabase
        .from('phone_numbers')
        .select('ai_enabled')
        .eq('phone_id', phoneId)
        .single();

      if (findError || !phone) {
        return reply.status(404).send({ message: 'Número não encontrado' });
      }

      const newStatus = !phone.ai_enabled;
      const { error: updateError } = await supabase
        .from('phone_numbers')
        .update({ ai_enabled: newStatus })
        .eq('phone_id', phoneId);

      if (updateError) return reply.status(500).send({ message: updateError.message });
      return reply.send({ message: 'Status alterado com sucesso', ai_enabled: newStatus });
    }
  );
}
