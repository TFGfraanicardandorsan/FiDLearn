import type { Logro } from '../types';
import { LOGRO_CATEGORY_LABELS } from '../types';

function getCategoriaClass(categoria: string) {
  if (categoria === 'ACADEMICO') return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
  if (categoria === 'SOCIAL') return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400';
  if (categoria === 'ASISTENCIA') return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
  return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
}

export default function LogroCard({ logro }: { logro: Logro }) {
  return (
    <div
      className={'rounded-xl border p-5 shadow-sm transition ' +
        (logro.obtenido
          ? 'border-sky-100 bg-white ring-2 ring-sky-500/20 dark:border-sky-900/50 dark:bg-navy-950'
          : 'border-transparent bg-gray-50/50 opacity-60 dark:bg-navy-900/30')}
    >
      <div className="flex items-start gap-3">
        <span className="text-3xl">{logro.icono}</span>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h4 className="font-semibold text-navy-900 dark:text-white">{logro.nombre}</h4>
            {logro.obtenido && (
              <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-bold text-green-700 dark:bg-green-900/30 dark:text-green-400">
                ✓
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{logro.descripcion}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {logro.obtenido && logro.fechaObtenido && (
              <div className="w-full text-xs text-gray-400 dark:text-gray-500">
                Obtenido: {new Date(logro.fechaObtenido).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' })}
              </div>
            )}
            <span className={'rounded-full px-2 py-0.5 text-xs ' + getCategoriaClass(logro.categoria)}>
              {LOGRO_CATEGORY_LABELS[logro.categoria as keyof typeof LOGRO_CATEGORY_LABELS] || logro.categoria}
            </span>
            {logro.asignaturaNombre && (
              <span className="rounded-full border border-sky-100 bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-600 dark:border-sky-800 dark:bg-sky-900/20 dark:text-sky-400">
                {logro.asignaturaNombre}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}