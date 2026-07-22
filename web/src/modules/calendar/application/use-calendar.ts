import { useState, useCallback } from "react";
import { CalendarEvent } from "../domain/calendar.types";
import { FlaskCalendarRepository } from "../infrastructure/flask-calendar.repository";

const repository = new FlaskCalendarRepository();

/**
 * Hook de Aplicação para gestão da Agenda.
 * Centraliza a lógica de busca, criação e exclusão (DRY).
 */
export function useCalendar() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchEvents = useCallback(async (timeMin?: string, timeMax?: string) => {
    setLoading(true);
    try {
      const data = await repository.getEvents(timeMin, timeMax);
      setEvents(data);
    } catch (error) {
      console.error("Falha ao buscar eventos:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const addEvent = async (event: Omit<CalendarEvent, 'id'>) => {
    try {
      await repository.createEvent(event);
      await fetchEvents(); // Recarrega
    } catch (error) {
      console.error("Falha ao criar evento:", error);
      throw error;
    }
  };

  const removeEvent = async (id: string) => {
    try {
      await repository.deleteEvent(id);
      setEvents(prev => prev.filter(e => e.id !== id));
    } catch (error) {
      console.error("Falha ao excluir evento:", error);
    }
  };

  return {
    events,
    loading,
    fetchEvents,
    addEvent,
    removeEvent
  };
}
