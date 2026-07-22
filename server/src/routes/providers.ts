import { FastifyInstance } from 'fastify';
import { ProvidersController } from '../presentation/controllers/ProvidersController';

export async function providersRoutes(server: FastifyInstance) {
  const controller = new ProvidersController();

  server.post('/providers-upload-photo', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const tenantId = (request.user as any).tenantId;
    const response = await controller.uploadPhoto({ tenantId, body: request.body });
    return reply.status(response.statusCode).send(response.data);
  });

  server.get('/providers', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const tenantId = (request.user as any).tenantId;
    const response = await controller.listProviders({ tenantId });
    return reply.status(response.statusCode).send(response.data);
  });

  server.post('/providers', { preHandler: [(server as any).supervisorOnly] }, async (request, reply) => {
    const tenantId = (request.user as any).tenantId;
    const response = await controller.createProvider({ tenantId, body: request.body });
    return reply.status(response.statusCode).send(response.data);
  });

  server.put('/providers/:id', { preHandler: [(server as any).supervisorOnly] }, async (request, reply) => {
    const tenantId = (request.user as any).tenantId;
    const response = await controller.updateProvider({ tenantId, params: request.params, body: request.body });
    return reply.status(response.statusCode).send(response.data);
  });

  server.delete('/providers/:id', { preHandler: [(server as any).supervisorOnly] }, async (request, reply) => {
    const tenantId = (request.user as any).tenantId;
    const response = await controller.deleteProvider({ tenantId, params: request.params });
    return reply.status(response.statusCode).send(response.data);
  });
}
