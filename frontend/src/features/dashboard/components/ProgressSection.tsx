import { Link } from 'react-router-dom';
import type { Progreso } from '../../asignaturas/modules/progreso/types';

interface ProgressSectionProps {
  progresoList: Progreso[];
}

export function ProgressSection({ progresoList }: ProgressSectionProps) {
  if (progresoList.length === 0) return null;

  return (
    <div className="mt-8">
      <div className="mb-4 flex items-center justify-between">
        <div><h3 className="text-xl font-bold text-navy-900 dark:text-white">Mi progreso</h3><p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Un vistazo a tu avance por asignatura.</p></div><Link to="/calificaciones" className="text-sm font-semibold text-sky-600 hover:text-sky-700 dark:text-sky-400">Ver calificaciones →
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {progresoList.map((p) => (
          <div key={p.asignaturaId} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-navy-900 dark:bg-navy-950">
            <h4 className="mb-2 truncate text-sm font-medium text-navy-900 dark:text-white">
              {p.asignaturaNombre}
            </h4>
            <div className="mb-2 h-2 w-full rounded-full bg-gray-200 dark:bg-navy-900">
              <div className="h-2 rounded-full bg-sky-500" style={{ width: `${p.porcentajeProgreso}%` }} />
            </div>
            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
              <span>{Math.round(p.porcentajeProgreso)}% completado</span>
              <span>Promedio: {p.promedioCalificaciones || '-'}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
