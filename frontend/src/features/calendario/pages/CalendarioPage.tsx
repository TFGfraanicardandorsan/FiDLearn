import ExportCalendarModal from '../components/ExportCalendarModal';
import { useCalendario } from '../hooks/useCalendario';

export default function CalendarioPage() {
  const { loading, showExport, setShowExport, monthNames, dayNames,
    year,month,cells,selectedDate,setSelectedDate,selectedEvents,events,
    todayStr,prevMonth,nextMonth,getEventsForDay,exportEvents } = useCalendario();

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Calendario</h2>
            <p className="text-gray-500 dark:text-gray-400">Deadlines de tareas, evaluaciones y anuncios</p>
          </div>
          <div>
            <button onClick={() => setShowExport(true)} className="inline-flex items-center gap-2 rounded bg-sky-500 px-3 py-2 text-white shadow-sm transition hover:bg-sky-600">
              Exportar calendario
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-500 border-t-transparent" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="rounded-xl bg-white p-4 shadow-sm dark:bg-navy-950">
              <div className="mb-4 flex items-center justify-between">
                <button onClick={prevMonth} className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-navy-900">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                </button>
                <h3 className="text-lg font-semibold text-navy-900 dark:text-white">{monthNames[month]} {year}</h3>
                <button onClick={nextMonth} className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-navy-900">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                </button>
              </div>

              <div className="mb-1 grid grid-cols-7">
                {dayNames.map((dayName) => (
                  <div key={dayName} className="py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-400">{dayName}</div>
                ))}
              </div>

              <div className="grid grid-cols-7">
                {cells.map((day, index) => {
                  if (day === null) {
                    return <div key={`empty-${index}`} className="min-h-[80px] p-1" />;
                  }

                  const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const dayEvents = getEventsForDay(day);
                  const isToday = dateStr === todayStr;
                  const isSelected = dateStr === selectedDate;

                  return (
                    <div
                      key={`day-${day}`}
                      onClick={() => setSelectedDate(dateStr)}
                      className={`min-h-[80px] cursor-pointer border border-gray-100 p-1 transition hover:bg-gray-50 dark:border-navy-900 dark:hover:bg-navy-900/50 ${
                        isSelected ? 'bg-sky-50 ring-2 ring-sky-500 dark:bg-sky-900/20' : ''
                      } ${isToday ? 'ring-1 ring-sky-400 shadow-inner' : ''}`}
                    >
                      <div className={`mb-1 text-sm font-medium ${isToday ? 'font-bold text-sky-600 dark:text-sky-400' : 'text-navy-700 dark:text-gray-300'}`}>
                        {day}
                      </div>
                      {dayEvents.slice(0, 3).map((event) => (
                        <div key={event.id} className={`mb-0.5 truncate rounded px-1 py-0.5 text-xs text-white ${event.color}`}>
                          {event.title}
                        </div>
                      ))}
                      {dayEvents.length > 3 && <div className="text-xs text-gray-500 dark:text-gray-400">+{dayEvents.length - 3} más</div>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl bg-white p-4 shadow-sm dark:bg-navy-950">
              <h4 className="mb-3 font-semibold text-navy-900 dark:text-white">Leyenda</h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-sky-500" /><span className="text-gray-600 dark:text-gray-400">Tarea</span></div>
                <div className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-red-500" /><span className="text-gray-600 dark:text-gray-400">Evaluación</span></div>
                <div className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-yellow-500" /><span className="text-gray-600 dark:text-gray-400">Simulacro</span></div>
                <div className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-green-500" /><span className="text-gray-600 dark:text-gray-400">Anuncio</span></div>
                <div className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-orange-500" /><span className="text-gray-600 dark:text-gray-400">Anuncio importante</span></div>
                <div className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-navy-700" /><span className="text-gray-600 dark:text-gray-400">Tutoría confirmada</span></div>
              </div>
            </div>

            <div className="rounded-xl bg-white p-4 shadow-sm dark:bg-navy-950">
              <h4 className="mb-3 font-semibold text-navy-900 dark:text-white">
                {selectedDate ? `Eventos del ${selectedDate}` : 'Selecciona un día'}
              </h4>
              {selectedDate && selectedEvents.length === 0 && <p className="text-sm text-gray-500 dark:text-gray-400">No hay eventos este día</p>}
              <div className="space-y-2">
                {selectedEvents.map((event) => (
                  <div key={event.id} className="rounded-lg border border-gray-200 p-3 dark:border-navy-900">
                    <div className={`mb-1 inline-block rounded px-2 py-0.5 text-xs text-white ${event.color}`}>{event.type}</div>
                    <p className="text-sm font-medium text-navy-900 dark:text-white">{event.title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{event.asignatura}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-white p-4 shadow-sm dark:bg-navy-950">
              <h4 className="mb-3 font-semibold text-navy-900 dark:text-white">Próximos eventos</h4>
              <div className="space-y-2">
                {events
                  .filter((event) => event.date >= todayStr)
                  .sort((a, b) => (a.date < b.date ? -1 : 1))
                  .slice(0, 5)
                  .map((event) => (
                    <div key={event.id} className="flex items-start gap-2">
                      <span className={`mt-1.5 h-2 w-2 flex-shrink-0 rounded-full ${event.color}`} />
                      <div>
                        <p className="text-sm font-medium text-navy-900 dark:text-white">{event.title}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{event.date} · {event.asignatura}</p>
                      </div>
                    </div>
                  ))}
                {events.filter((event) => event.date >= todayStr).length === 0 && <p className="text-sm text-gray-500 dark:text-gray-400">No hay eventos próximos</p>}
              </div>
            </div>
          </div>
        </div>
      )}

      <ExportCalendarModal open={showExport} onClose={() => setShowExport(false)} events={exportEvents} />
    </div>
  );
}
