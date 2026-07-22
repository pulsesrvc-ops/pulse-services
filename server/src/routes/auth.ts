import { FastifyInstance } from 'fastify';
import bcrypt from 'bcryptjs';
import { supabase } from '../lib/supabase';
import { config } from '../config';
import { RbacUseCases } from '../modules/rbac/application/useCases/RbacUseCases';

export async function authRoutes(server: FastifyInstance) {
  server.post('/login', async (request, reply) => {
    const { username, password } = request.body as any;

    if (!username || !password) {
      return reply.status(400).send({ message: 'Usuário e senha são obrigatórios.' });
    }

    const { data: user, error } = await supabase
      .from('users')
      .select('id, username, password, name, role, permissions, agent_id, tenant_id')
      .eq('username', username)
      .single();

    if (error || !user) {
      return reply.status(401).send({ message: 'Credenciais inválidas.' });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return reply.status(401).send({ message: 'Credenciais inválidas.' });
    }

    const token = server.jwt.sign(
      { sub: user.agent_id, role: user.role, tenantId: user.tenant_id, userId: user.id },
      { expiresIn: config.jwtExpiry }
    );

    const rbac = new RbacUseCases();
    const dynamicPermissions = await rbac.getUserPermissionNames(user.tenant_id, user.id);

    return reply.send({
      token,
      agentId: user.agent_id,
      name: user.name,
      role: user.role,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
        permissions: dynamicPermissions,
        agentId: user.agent_id,
        tenantId: user.tenant_id,
      },
    });
  });
}
