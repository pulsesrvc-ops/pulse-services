import { FastifyInstance } from 'fastify';
import { SupabaseGoogleCalendarConfigRepository } from '../modules/integrations/google-calendar/infrastructure/database/SupabaseGoogleCalendarConfigRepository';
import { GoogleCalendarProvider } from '../modules/integrations/google-calendar/infrastructure/api/GoogleCalendarProvider';
import { ConnectCalendarCommand } from '../modules/integrations/google-calendar/application/commands/ConnectCalendarCommand';
import { GoogleCalendarConfig } from '../modules/integrations/google-calendar/domain/entities/GoogleCalendarConfig';

/**
 * Rota de Calendário
 */
export async function calendarRoutes(server: FastifyInstance) {
  const calendarProvider = new GoogleCalendarProvider();
  
  // Repositório real do Supabase
  const configRepo = new SupabaseGoogleCalendarConfigRepository();

  server.get('/calendar/events', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    // TODO: Injetar IAppointmentRepository real (ex: PrismaAppointmentRepo)
    // Para visualização no Dashboard, retornamos mock do formato "Appointment" da nossa Entidade DDD.
    
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const mockAppointments = [
      {
        id: 'mock-1',
        tenantId: 'mock_tenant_id',
        providerId: 'Binha', // Um prestador
        clientName: 'Roberto',
        clientPhone: '5511999999999',
        serviceName: 'Corte Degradê',
        startTime: new Date(today.setHours(10, 0, 0, 0)).toISOString(),
        endTime: new Date(today.setHours(10, 45, 0, 0)).toISOString(),
        status: 'SCHEDULED'
      },
      {
        id: 'mock-2',
        tenantId: 'mock_tenant_id',
        providerId: 'Lauryn', // Outro prestador
        clientName: 'Maria',
        clientPhone: '5511888888888',
        serviceName: 'Luzes',
        startTime: new Date(today.setHours(14, 30, 0, 0)).toISOString(),
        endTime: new Date(today.setHours(16, 0, 0, 0)).toISOString(),
        status: 'SCHEDULED'
      },
      {
        id: 'mock-3',
        tenantId: 'mock_tenant_id',
        providerId: 'Binha', // O mesmo prestador (mesma cor)
        clientName: 'João',
        clientPhone: '5511777777777',
        serviceName: 'Corte + Barba',
        startTime: new Date(tomorrow.setHours(9, 0, 0, 0)).toISOString(),
        endTime: new Date(tomorrow.setHours(10, 0, 0, 0)).toISOString(),
        status: 'SCHEDULED'
      }
    ];

    return reply.send(mockAppointments);
  });

  server.get('/calendar/auth', { preHandler: [(server as any).authenticate] }, async (request: any, reply) => {
    const tenantId = request.user.tenantId;
    
    const config = await configRepo.findByTenantId(tenantId);
    
    try {
      const googleAuthUrl = calendarProvider.generateAuthUrl(config, tenantId);
      // Retorna a URL como JSON para que o frontend possa fazer o redirect
      return reply.send({ url: googleAuthUrl });
    } catch (err: any) {
      console.error(err);
      return reply.status(500).send({ error: 'Erro ao gerar URL: ' + err.message });
    }
  });

  server.get('/calendar/callback', async (request: any, reply) => {
    const { code, state: tenantId } = request.query;

    if (!code || !tenantId) {
      return reply.status(400).send({ error: 'Faltam parâmetros de autenticação' });
    }

    try {
      // Tenta buscar a config existente
      let config = await configRepo.findByTenantId(tenantId);

      // Se não existir (Fluxo Plug & Play direto), criamos uma nova instância vazia
      if (!config) {
        config = GoogleCalendarConfig.create({ tenantId });
      }

      const connectCommand = new ConnectCalendarCommand(configRepo, calendarProvider);
      // Aqui o execute agora recebe a config (ou criamos lá dentro)
      // Vamos ajustar o comando para não falhar se não houver config prévia
      await connectCommand.execute({ tenantId, code });
      
      console.log(`[Google OAuth] Sucesso! Código recebido para Tenant: ${tenantId}`);
      
      return reply.redirect(302, 'http://localhost:3000/settings?integration=success');
    } catch (err) {
      console.error('Erro ao conectar Google Calendar:', err);
      return reply.redirect(302, 'http://localhost:3000/settings?integration=error');
    }
  });
}
