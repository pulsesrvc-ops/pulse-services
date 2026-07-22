import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwtPlugin from '@fastify/jwt';
import { config } from './config';
import { authRoutes } from './routes/auth';
import { phonesRoutes } from './routes/phones';
import { conversationsRoutes } from './routes/conversations';
import { webhookRoutes } from './routes/webhook';
import { usersRoutes } from './routes/users';
import { dashboardRoutes } from './routes/dashboard';
import { providersRoutes } from './routes/providers';
import { servicesRoutes } from './routes/services';
import { calendarRoutes } from './routes/calendar';
import { flowsRoutes } from './routes/flows';
import { invoiceRoutes } from './routes/invoice';
import { rbacRoutes } from './routes/rbac';
import { tenantsRoutes } from './routes/tenants';
import { RbacUseCases } from './modules/rbac/application/useCases/RbacUseCases';

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: { sub: string; role: string; tenantId: string; userId: string };
    user: { sub: string; role: string; tenantId: string; userId: string };
  }
}

const server = Fastify({ logger: { level: 'info' } });

// ── Plugins ───────────────────────────────────────────────────────────────────
server.register(cors, {
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});

server.register(jwtPlugin, { secret: config.jwtSecret });

// ── Auth decorator (reused by protected routes) ───────────────────────────────
server.decorate('authenticate', async function (request: any, reply: any) {
  try {
    await request.jwtVerify();
  } catch (err) {
    reply.status(401).send({ message: 'Token inválido ou em falta!' });
  }
});

server.decorate('supervisorOnly', async function (request: any, reply: any) {
  try {
    await request.jwtVerify();
    if (request.user.role !== 'supervisor') {
      reply.status(403).send({ message: 'Acesso de supervisor necessário!' });
    }
  } catch (err) {
    reply.status(401).send({ message: 'Token inválido ou em falta!' });
  }
});

server.decorate('requirePermission', function (permissionName: string) {
  return async function (request: any, reply: any) {
    try {
      await request.jwtVerify();
      const tenantId = request.user.tenantId;
      const userId = request.user.userId;
      
      const rbac = new RbacUseCases();
      const hasPerm = await rbac.hasPermission(tenantId, userId, permissionName);
      
      if (!hasPerm) {
        reply.status(403).send({ message: 'Acesso negado: Permissão insuficiente.' });
      }
    } catch (err) {
      reply.status(401).send({ message: 'Token inválido ou em falta!' });
    }
  };
});

// ── Routes ────────────────────────────────────────────────────────────────────
server.register(authRoutes, { prefix: '/api' });
server.register(phonesRoutes, { prefix: '/api' });
server.register(conversationsRoutes, { prefix: '/api' });
server.register(usersRoutes, { prefix: '/api' });
server.register(dashboardRoutes, { prefix: '/api' });
server.register(providersRoutes, { prefix: '/api' });
server.register(servicesRoutes, { prefix: '/api' });
server.register(calendarRoutes, { prefix: '/api' });
server.register(flowsRoutes, { prefix: '/api' });
server.register(invoiceRoutes, { prefix: '/api' });
server.register(rbacRoutes, { prefix: '/api' });
server.register(tenantsRoutes, { prefix: '/api' });
server.register(webhookRoutes);

server.get('/', async () => ({ 
  message: 'LM Chatbot API is running!',
  endpoints: {
    health: '/health',
    flows: '/api/flows'
  }
}));

server.get('/health', async () => ({ status: 'ok' }));

// ── Start ─────────────────────────────────────────────────────────────────────
server.listen({ port: config.port, host: '0.0.0.0' }, (err, address) => {
  if (err) {
    server.log.error(err);
    process.exit(1);
  }
  console.log(`🚀 Fastify server running at ${address}`);
});
