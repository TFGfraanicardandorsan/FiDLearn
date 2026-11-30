import { Link } from 'react-router-dom';
import type { UpcomingItem } from '../types';

interface DeadlinesSectionProps {
  upcoming: UpcomingItem[];
}

export function DeadlinesSection({ upcoming }: DeadlinesSectionProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-navy-900 dark:bg-navy-950 sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <div><h3 className="text-lg font-bold text-navy-900 dark:text-white">Próximas entregas</h3><p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Ordenadas por fecha límite</p></div><Link to="/calendario" className="text-sm font-semibold text-sky-600 hover:text-sky-700 dark:text-sky-400">Ver calendario →
        </Link>
      </div>
      {upcoming.length === 0 ? (
        <p className="rounded-xl bg-slate-50 p-4 text-sm text-gray-500 dark:bg-navy-900/60 dark:text-gray-400">No tienes entregas próximas. ¡Todo al día!</p>
      ) : (
        <div className="space-y-3">
          {upcoming.map((item, idx) => {
            const typeColor =
              item.tipo === 'EVALUACION'
                ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                : item.tipo === 'SIMULACRO'
                  ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                  : 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400';
            return (
              <Link key={item.id || idx} to={`/asignaturas/${item.asignaturaId}?seccion=tareas`} className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-slate-50 dark:hover:bg-navy-900">
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${typeColor}`}>
                  {item.tipo}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-navy-900 dark:text-white">{item.titulo}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{item.asignatura}</p>
                </div>
                <span className="flex-shrink-0 text-right text-xs font-semibold text-gray-600 dark:text-gray-300">{new Date(item.fecha).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })}</span></Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
