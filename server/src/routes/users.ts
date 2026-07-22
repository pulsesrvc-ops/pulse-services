import { FastifyInstance } from 'fastify';
import bcrypt from 'bcryptjs';
import { supabase } from '../lib/supabase';

export async function usersRoutes(server: FastifyInstance) {
  server.get('/users', { preHandler: [(server as any).requirePermission('users.view')] }, async (request, reply) => {
    const tenantId = (request.user as any).tenantId;
    const { data, error } = await supabase
      .from('users')
      .select('id, username, name, role, permissions, agent_id, provider_id')
      .eq('tenant_id', tenantId);

    if (error) return reply.status(500).send({ message: error.message });
    return reply.send(data);
  });

  server.post('/users/create', { preHandler: [(server as any).requirePermission('users.create')] }, async (request, reply) => {
    const { username, password, name, role, permissions } = request.body as any;
    const tenantId = (request.user as any).tenantId;

    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .eq('username', username)
      .eq('tenant_id', tenantId)
      .single();

    if (existing) {
      return reply.status(400).send({ message: 'Usuário já existe nesta empresa.' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const { error } = await supabase.from('users').insert({
      tenant_id: tenantId,
      username,
      password: hashedPassword,
      name,
      role: role || 'agent',
      permissions: permissions || ['Geral'],
      agent_id: (name || '').toUpperCase(),
    });

    if (error) return reply.status(500).send({ message: error.message });
    return reply.status(201).send({ message: 'Usuário criado' });
  });

  server.delete('/users/:userId', { preHandler: [(server as any).requirePermission('users.delete')] }, async (request, reply) => {
    const { userId } = request.params as any;
    const tenantId = (request.user as any).tenantId;

    const { error } = await supabase.from('users').delete().eq('id', userId).eq('tenant_id', tenantId);
    if (error) return reply.status(500).send({ message: error.message });
    return reply.send({ message: 'Usuário excluído' });
  });
}
