import { IGoogleCalendarConfigRepository } from '../../domain/repositories/IGoogleCalendarConfigRepository';
import { IGoogleCalendarProvider } from '../../infrastructure/api/GoogleCalendarProvider';
import { Appointment } from '../../../../calendar/domain/entities/Appointment';
import { IAppointmentRepository } from '../../../../calendar/domain/repositories/IAppointmentRepository';

interface ScheduleEventDTO {
  tenantId: string;
  providerId?: string; // ID of the barber/professional
  clientPhone: string;
  clientName?: string;
  startTime: Date;
  endTime: Date;
  serviceName?: string;
}

export class ScheduleEventCommand {
  constructor(
    private configRepo: IGoogleCalendarConfigRepository,
    private googleCalendarProvider: IGoogleCalendarProvider,
    private appointmentRepo: IAppointmentRepository
  ) {}

  async execute(dto: ScheduleEventDTO): Promise<void> {
    console.log(`[ScheduleEventCommand] Executando para o tenant: ${dto.tenantId}`);

    // 1. Fetch Tenant's Google Calendar Config
    const fetchedConfig = await this.configRepo.findByTenantId(dto.tenantId);
    if (!fetchedConfig) {
      throw new Error(`Configuração do Google Agenda não encontrada para o tenant ${dto.tenantId}`);
    }
    
    let config = fetchedConfig;

    // 2. Check if token is expired and refresh if necessary
    if (config.isExpired()) {
      config = await this.googleCalendarProvider.refreshAccessToken(config);
      await this.configRepo.save(config);
    }

    // 3. Determine the target Calendar ID based on the Provider
    const targetCalendarId = dto.providerId ? `${dto.providerId}@group.calendar.google.com` : 'primary'; // Mock logic

    // 4. Create Event Data
    const eventTitle = dto.serviceName 
      ? `[${dto.providerId || 'Geral'}] ${dto.serviceName} - ${dto.clientName || dto.clientPhone}`
      : `Agendamento - ${dto.clientName || dto.clientPhone}`;

    // 5. Call Google Calendar API (External Sync)
    const eventId = await this.googleCalendarProvider.scheduleEvent(config, {
      title: eventTitle,
      description: `Agendamento automático via Chatbot.\nCliente: ${dto.clientPhone}`,
      startTime: dto.startTime,
      endTime: dto.endTime,
      calendarId: targetCalendarId
    });

    console.log(`[ScheduleEventCommand] Evento criado no Google Agenda com ID: ${eventId}`);

    // 6. Save Appointment in Local Database (Internal Sync)
    const localAppointment = Appointment.create({
      tenantId: dto.tenantId,
      providerId: dto.providerId || 'geral',
      clientPhone: dto.clientPhone,
      clientName: dto.clientName,
      serviceName: dto.serviceName,
      startTime: dto.startTime,
      endTime: dto.endTime,
      status: 'SCHEDULED',
      externalEventId: eventId
    });

    await this.appointmentRepo.save(localAppointment);

    console.log(`[ScheduleEventCommand] Salvamento duplo concluído: Banco Local + Google Agenda sincronizados.`);
  }
}
