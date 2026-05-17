import { useEffect, useState } from 'react';
import type { Asignatura } from '../../asignaturas/types';
import type { SolicitudTutoria } from '../../asignaturas/modules/tutorias/types';
import type { Tarea } from '../../asignaturas/modules/tareas/types';
import type { Anuncio } from '../../anuncios/types';
import { calendarioApi } from '../api/calendarioApi';
import type { CalendarEvent, CalendarExportEvent } from '../types';
import { getDaysInMonth, getFirstDayOfMonth } from '../utils/formatterDays';

export function useCalendario() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showExport, setShowExport] = useState(false);

  useEffect(() => {
    let active = true;

    const loadEvents = async () => {
      setLoading(true);

      try {
        const asignaturasResponse = await calendarioApi.getAsignaturas();
        const asignaturas = asignaturasResponse.data;

        const eventsByAsignatura = await Promise.all(
          asignaturas.map(async (asignatura: Asignatura) => {
            const [tareasResponse, anunciosResponse] = await Promise.all([
              calendarioApi.getTareasByAsignatura(asignatura.id),
              calendarioApi.getAnunciosByAsignatura(asignatura.id),
            ]);

            const taskEvents = tareasResponse.data.flatMap((tarea: Tarea) => {
              const dateStr = tarea.fechaEntrega ? tarea.fechaEntrega.substring(0, 10) : '';
              if (!dateStr) return [];

              const typeLabel = tarea.tipoTarea === 'EVALUACION' ? 'Evaluación' : tarea.tipoTarea === 'SIMULACRO' ? 'Simulacro' : 'Tarea';
              const color = tarea.tipoTarea === 'EVALUACION' ? 'bg-red-500' : tarea.tipoTarea === 'SIMULACRO' ? 'bg-yellow-500' : 'bg-sky-500';

              return [{
                id: `tarea-${tarea.id}`,
                title: `${typeLabel}: ${tarea.titulo}`,
                date: dateStr,
                type: tarea.tipoTarea,
                color,
                asignatura: asignatura.nombre,
              }];
            });

            const announcementEvents = anunciosResponse.data.flatMap((anuncio: Anuncio) => {
              const dateStr = anuncio.fechaCreacion ? anuncio.fechaCreacion.substring(0, 10) : '';
              if (!dateStr) return [];

              return [{
                id: `anuncio-${anuncio.id}`,
                title: `📢 ${anuncio.titulo}`,
                date: dateStr,
                type: 'ANUNCIO',
                color: anuncio.importante ? 'bg-orange-500' : 'bg-green-500',
                asignatura: asignatura.nombre,
              }];
            });

            return [...taskEvents, ...announcementEvents];
          })
        );

        const tutoringEvents: CalendarEvent[] = [];
        try {
          const solicitudesResponse = await calendarioApi.getMisSolicitudes();
          solicitudesResponse.data.forEach((solicitud: SolicitudTutoria) => {
            if (solicitud.estado === 'CONFIRMADA') {
              tutoringEvents.push({
                id: `tutoria-${solicitud.id}`,
                title: `📅 Tutoría con ${solicitud.profesorNombre}`,
                date: solicitud.fecha,
                type: 'TUTORIA',
                color: 'bg-navy-700',
                asignatura: solicitud.asignaturaNombre,
              });
            }
          });
        } catch {
          // Keep the rest of the calendar if tutoring events fail.
        }

        if (!active) return;
        setEvents([...eventsByAsignatura.flat(), ...tutoringEvents]);
      } catch {
        if (active) {
          setEvents([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadEvents();

    return () => {
      active = false;
    };
  }, []);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const dayNames = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const getEventsForDay = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.filter((event) => event.date === dateStr);
  };

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const selectedEvents = selectedDate ? events.filter((event) => event.date === selectedDate) : [];

  const cells: (number | null)[] = [];
  for (let index = 0; index < firstDay; index += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);

  const exportEvents: CalendarExportEvent[] = events.map((event) => ({
    id: event.id,
    title: event.title,
    date: event.date,
    type: event.type,
    asignatura: event.asignatura,
  }));

  return { events, loading, selectedDate, setSelectedDate,
    showExport, setShowExport, year,month, monthNames,
    dayNames,todayStr,selectedEvents,cells,getEventsForDay,
    prevMonth,nextMonth,exportEvents};
}
