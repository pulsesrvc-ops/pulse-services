import { FastifyInstance } from 'fastify';
import { supabase } from '../lib/supabase';

export async function servicesRoutes(server: FastifyInstance) {
  // GET /api/services
  server.get('/services', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const tenantId = (request.user as any).tenantId;

    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('tenant_id', tenantId)
      .eq('is_active', true);

    if (error) return reply.status(500).send({ message: error.message });
    
    const mapped = (data || []).map(s => ({
      ...s,
      id: s.id,
      isActive: s.is_active,
      createdAt: s.created_at
    }));

    return reply.send(mapped);
  });

  // POST /api/services
  server.post('/services', { preHandler: [(server as any).supervisorOnly] }, async (request, reply) => {
    const data = request.body as any;
    const tenantId = (request.user as any).tenantId;
    
    const { data: newService, error } = await supabase
      .from('services')
      .insert({
        tenant_id: tenantId,
        name: data.name,
        duration: data.duration || 30,
        price: data.price || 0,
        category: data.category || 'Geral',
        is_active: true
      })
      .select()
      .single();

    if (error) return reply.status(500).send({ message: error.message });
    return reply.status(201).send(newService);
  });
}
