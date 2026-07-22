import apiClient from "@/shared/lib/api-client";
import { CalendarEvent, ICalendarRepository } from "../domain/calendar.types";

/**
 * Implementação do Repositório de Calendário consumindo a API Flask.
 * Camada de Infrastructure (DDD).
 */
export class FlaskCalendarRepository implements ICalendarRepository {
  async getEvents(timeMin?: string, timeMax?: string): Promise<CalendarEvent[]> {
    const params = new URLSearchParams();
    if (timeMin) params.append('timeMin', timeMin);
    if (timeMax) params.append('timeMax', timeMax);

    const response = await apiClient.get<any[]>(`/api/calendar/events?${params.toString()}`);
    
    // Mapeia o formato do Appointment (Backend DDD) para o nosso domínio de UI
    return response.data.map((app: any, index: number) => {
      const title = app.serviceName 
        ? `[${app.providerId}] ${app.serviceName} - ${app.clientName || app.clientPhone}`
        : `[${app.providerId}] Agendamento`;

      return {
        id: app.id || `temp-${index}`,
        title: title,
        start: app.startTime,
        end: app.endTime,
        description: `Telefone: ${app.clientPhone} | Status: ${app.status}`,
        // Define uma cor específica baseada no providerId para visualização no FullCalendar
        colorClass: this.getProviderColorClass(app.providerId)
      };
    });
  }

  async createEvent(event: Omit<CalendarEvent, "id">): Promise<CalendarEvent> {
    const response = await apiClient.post('/api/calendar/events', event);
    return response.data;
  }

  async updateEvent(id: string, event: Partial<CalendarEvent>): Promise<CalendarEvent> {
    const response = await apiClient.put(`/api/calendar/events/${id}`, event);
    return response.data;
  }

  async deleteEvent(id: string): Promise<void> {
    await apiClient.delete(`/api/calendar/events/${id}`);
  }

  private getProviderColorClass(providerId: string): string {
    const colors = ['event-green', 'event-orange', 'event-purple', 'event-red', 'event-blue'];
    // Cria um hash simples do ID para manter a cor consistente para o mesmo provider
    let hash = 0;
    for (let i = 0; i < providerId.length; i++) {
      hash = providerId.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % colors.length;
    return colors[index];
  }
}
