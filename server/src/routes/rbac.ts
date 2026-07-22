import { FastifyInstance } from 'fastify';
import { RbacController } from '../presentation/controllers/RbacController';

export async function rbacRoutes(server: FastifyInstance) {
  const controller = new RbacController();

  server.get('/rbac/roles', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const tenantId = (request.user as any).tenantId;
    const response = await controller.getRoles({ tenantId, query: request.query });
    return reply.status(response.statusCode).send(response.data);
  });

  server.get('/rbac/permissions', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const tenantId = (request.user as any).tenantId;
    const response = await controller.getPermissions({ tenantId });
    return reply.status(response.statusCode).send(response.data);
  });

  server.post('/rbac/roles', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const tenantId = (request.user as any).tenantId;
    const response = await controller.createRole({ tenantId, body: request.body });
    return reply.status(response.statusCode).send(response.data);
  });

  server.put('/rbac/roles/:roleId/permissions', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const tenantId = (request.user as any).tenantId;
    const response = await controller.updateRolePermissions({ tenantId, params: request.params, body: request.body });
    return reply.status(response.statusCode).send(response.data);
  });

  server.delete('/rbac/roles/:roleId', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const tenantId = (request.user as any).tenantId;
    const response = await controller.deleteRole({ tenantId, params: request.params });
    return reply.status(response.statusCode).send(response.data);
  });

  // User access mapping
  server.get('/rbac/users/:userId', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const tenantId = (request.user as any).tenantId;
    const response = await controller.getUserAccess({ tenantId, params: request.params });
    return reply.status(response.statusCode).send(response.data);
  });

  server.put('/rbac/users/:userId', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const tenantId = (request.user as any).tenantId;
    const response = await controller.updateUserAccess({ tenantId, params: request.params, body: request.body });
    return reply.status(response.statusCode).send(response.data);
  });
}
