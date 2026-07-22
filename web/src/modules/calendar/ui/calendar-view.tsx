"use client"

import React, { useEffect, useRef } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import listPlugin from '@fullcalendar/list';
import interactionPlugin from '@fullcalendar/interaction';
import ptBrLocale from '@fullcalendar/core/locales/pt-br';
import { useCalendar } from '../application/use-calendar';
import { Plus, ChevronLeft, ChevronRight, Play } from 'lucide-react';

export function CalendarView() {
  const { events, fetchEvents } = useCalendar();
  const calendarRef = useRef<FullCalendar>(null);

  // Carrega eventos iniciais
  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleDatesSet = (info: any) => {
    fetchEvents(info.startStr, info.endStr);
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Custom Header Estilo Print */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <button 
              onClick={() => calendarRef.current?.getApi().prev()}
              className="p-1.5 hover:bg-white hover:shadow-sm rounded-md transition-all text-gray-600"
            >
              <ChevronLeft size={18} />
            </button>
            <button 
              onClick={() => calendarRef.current?.getApi().next()}
              className="p-1.5 hover:bg-white hover:shadow-sm rounded-md transition-all text-gray-600"
            >
              <ChevronRight size={18} />
            </button>
          </div>
          
          <h2 className="text-xl font-bold text-gray-800 min-w-[150px]">
            {calendarRef.current?.getApi().view.title || 'Agenda'}
          </h2>

          <button 
            onClick={() => calendarRef.current?.getApi().today()}
            className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-100 transition-colors"
          >
            <Play size={10} fill="currentColor" />
          </button>
        </div>

        <div className="flex items-center space-x-2">
          <select 
            onChange={(e) => calendarRef.current?.getApi().changeView(e.target.value)}
            className="px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none bg-white hover:bg-gray-50 transition-colors"
            defaultValue="timeGridDay"
          >
            <option value="dayGridMonth">Mês</option>
            <option value="timeGridWeek">Semana</option>
            <option value="timeGridDay">Dia</option>
            <option value="listMonth">Lista</option>
          </select>
          
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-md hover:bg-blue-700 transition-all active:scale-95 flex items-center">
            <Plus size={16} className="mr-2" />
            <span className="hidden sm:inline">Novo Horário</span>
          </button>
        </div>
      </div>

      {/* Calendar Container */}
      <div className="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <FullCalendar
          ref={calendarRef}
          plugins={[dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
          initialView="timeGridDay"
          locale={ptBrLocale}
          events={events as any}
          headerToolbar={false}
          height="100%"
          slotMinTime="08:00:00"
          slotMaxTime="21:00:00"
          slotDuration="00:15:00"
          nowIndicator={true}
          allDaySlot={false}
          datesSet={handleDatesSet}
          eventClassNames={(arg) => {
            return [arg.event.extendedProps.colorClass || 'event-blue'];
          }}
        />
      </div>
    </div>
  );
}
