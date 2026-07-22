import { FastifyInstance } from 'fastify';
import { TenantController } from '../modules/tenants/presentation/controllers/TenantController';

export async function tenantsRoutes(fastify: FastifyInstance) {
  const controller = new TenantController();

  fastify.post('/tenants/register', { preValidation: [(fastify as any).requirePermission('tenants.create')] }, async (request, reply) => {
    const response = await controller.register({ body: request.body });
    reply.status(response.statusCode).send(response.data);
  });
}
