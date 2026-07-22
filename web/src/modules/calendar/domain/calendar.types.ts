/**
 * Interface que define o contrato do Repositório de Calendário.
 * Conceito DDD: Independência de tecnologia.
 */
export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  description?: string;
  colorClass?: string;
}

export interface ICalendarRepository {
  getEvents(timeMin?: string, timeMax?: string): Promise<CalendarEvent[]>;
  createEvent(event: Omit<CalendarEvent, 'id'>): Promise<CalendarEvent>;
  updateEvent(id: string, event: Partial<CalendarEvent>): Promise<CalendarEvent>;
  deleteEvent(id: string): Promise<void>;
}
