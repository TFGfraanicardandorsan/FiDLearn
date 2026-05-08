import type { Anuncio } from '../types';
import { formatFullDateTime } from '../../../shared/utils/formatters';

export default function AnuncioCard({ anuncio }: { anuncio: Anuncio }) {
  const getDestino = (a: Anuncio): string => {
    if (a.esGeneral) return 'Todos los usuarios';
    if (a.gradoNombre) return `Grado: ${a.gradoNombre}`;
    if (a.grupoNombre) return `Grupo: ${a.grupoNombre}`;
    if (a.asignaturaNombre) return `Asignatura: ${a.asignaturaNombre}`;
    return '';
  };

  const destino = getDestino(anuncio);

  return (
    <div
      className={`rounded-xl bg-white dark:bg-navy-950 p-6 shadow-sm border border-gray-100 dark:border-navy-900 transition-all hover:shadow-md ${
        anuncio.importante
          ? 'border-l-4 border-l-sky-500 dark:border-l-sky-500'
          : 'border-l-4 border-l-transparent'
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            {anuncio.importante && (
              <span className="text-[10px] font-bold uppercase py-0.5 px-1.5 rounded bg-sky-100 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800">
                Prioridad
              </span>
            )}
            <h4 className="font-bold text-navy-900 dark:text-white">{anuncio.titulo}</h4>
          </div>
          <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
            {anuncio.autorNombre} · {formatFullDateTime(anuncio.fechaCreacion)}
          </p>
          <div className="mt-2 text-[10px] font-bold text-sky-600 dark:text-sky-400 uppercase tracking-tighter bg-sky-50 dark:bg-sky-900/20 px-2 py-1 rounded inline-block border border-sky-100 dark:border-sky-900/50">
            {destino}
          </div>
        </div>
      </div>
      <p className="mt-4 text-sm text-navy-900 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
        {anuncio.contenido}
      </p>
    </div>
  );
}
