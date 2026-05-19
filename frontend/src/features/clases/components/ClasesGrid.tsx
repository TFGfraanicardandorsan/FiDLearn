import type { Clase } from '../types';

export default function ClasesGrid({ items }: { items: Clase[] }) {
  if (items.length === 0) {
    return <p className="py-12 text-center text-gray-500 dark:text-gray-400">No hay clases registradas</p>;
  }

  return (
    <div className="overflow-hidden rounded-xl bg-white dark:bg-navy-950 shadow-sm border border-gray-200 dark:border-navy-900 transition-colors">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-navy-900">
        <thead className="bg-gray-50 dark:bg-navy-900/50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Asignatura</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Profesor</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Estudiante</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Horario</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-navy-900">
          {items.map((c) => (
            <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-navy-900 transition-colors">
              <td className="px-4 py-3 text-sm font-medium text-navy-900 dark:text-white">{c.asignaturaNombre}</td>
              <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">{c.profesorNombre}</td>
              <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">{c.alumnoNombre}</td>
              <td className="px-4 py-3 text-xs text-gray-400 font-mono tracking-tighter">{c.horaComienzo} — {c.horaFin}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
