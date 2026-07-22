import { FastifyInstance } from 'fastify';
import { FlowController, HttpRequest } from '../presentation/controllers/FlowController';

export async function flowsRoutes(server: FastifyInstance) {
  
  const flowController = new FlowController();

  function buildRequest(request: any): HttpRequest {
    return {
      tenantId: request.user?.tenantId,
      body: request.body,
      params: request.params,
      query: request.query,
    };
  }

  // ── GET /api/flows ── Lista todos os fluxos do tenant ───────────────────────
  server.get('/flows', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const response = await flowController.getFlows(buildRequest(request));
    return reply.status(response.statusCode).send(response.data);
  });

  // ── GET /api/flows/:id ── Retorna nós e arestas de um fluxo específico ──────
  server.get('/flows/:id', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const response = await flowController.getFlowDetails(buildRequest(request));
    return reply.status(response.statusCode).send(response.data);
  });

  // ── POST /api/flows ── Cria um novo fluxo vazio ──────────────────────────────
  server.post('/flows', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const response = await flowController.createFlow(buildRequest(request));
    return reply.status(response.statusCode).send(response.data);
  });

  // ── PUT /api/flows/:id ── Salva nós e arestas de um fluxo ───────────────────
  server.put('/flows/:id', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const response = await flowController.saveFlow(buildRequest(request));
    return reply.status(response.statusCode).send(response.data);
  });

  // ── PATCH /api/flows/:id/activate ── Define o fluxo ativo do bot ────────────
  server.patch('/flows/:id/activate', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const response = await flowController.activateFlow(buildRequest(request));
    return reply.status(response.statusCode).send(response.data);
  });

  // ── DELETE /api/flows/:id ── Deleta um fluxo ─────────────────────────────────
  server.delete('/flows/:id', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const response = await flowController.deleteFlow(buildRequest(request));
    return reply.status(response.statusCode).send(response.data);
  });

  // ── POST /api/flows/:id/trigger ── Disparo Ativo de Fluxo ────────────────────
  server.post('/flows/:id/trigger', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const response = await flowController.triggerFlow(buildRequest(request));
    return reply.status(response.statusCode).send(response.data);
  });
}
