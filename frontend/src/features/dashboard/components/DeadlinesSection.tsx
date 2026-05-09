import { Link } from 'react-router-dom';
import type { UpcomingItem } from '../types';

interface DeadlinesSectionProps {
  upcoming: UpcomingItem[];
}

export function DeadlinesSection({ upcoming }: DeadlinesSectionProps) {
  return (
    <div className="rounded-xl bg-white p-5 shadow-sm dark:bg-navy-950">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-navy-900 dark:text-white">📅 Próximos Plazos</h3>
        <Link to="/calendario" className="text-sm text-sky-600 hover:underline dark:text-sky-400">
          Ver calendario
        </Link>
      </div>
      {upcoming.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">No hay plazos próximos</p>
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
              <div key={idx} className="flex items-center gap-3">
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${typeColor}`}>
                  {item.tipo}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-navy-900 dark:text-white">{item.titulo}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{item.asignatura}</p>
                </div>
                <span className="flex-shrink-0 text-xs text-gray-500 dark:text-gray-400">{item.fecha}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
