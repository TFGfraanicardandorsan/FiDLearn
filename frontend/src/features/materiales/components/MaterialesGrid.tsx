import type { Material } from '../types';

type MaterialesGridProps = {
  materiales: Material[];
  onEdit: (material: Material) => void;
  onDelete: (id: number) => void;
};

const tipoEmoji: Record<string, string> = {
  DOCUMENTO: '📄',
  VIDEO: '🎬',
  ENLACE: '🔗',
  PRESENTACION: '📊',
  EJERCICIO: '✏️',
  OTRO: '📦',
};

export default function MaterialesGrid({ materiales, onEdit, onDelete }: MaterialesGridProps) {
  if (materiales.length === 0) {
    return (
      <div className="rounded-xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-200 dark:border-navy-900">
        <p className="text-5xl">📂</p>
        <p className="mt-4 text-lg font-medium text-navy-900 dark:text-white">No hay materiales</p>
        <p className="text-gray-500 dark:text-gray-400">Sube tu primer material educativo</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {materiales.map((m) => (
        <div key={m.id} className="rounded-xl bg-white dark:bg-navy-950 p-5 shadow-sm hover:shadow-md transition border border-gray-200 dark:border-navy-900">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{tipoEmoji[m.tipo] || '📦'}</span>
              <div>
                <h3 className="font-semibold text-navy-900 dark:text-white">{m.titulo}</h3>
                <p className="text-[10px] uppercase tracking-wider font-bold text-gray-400 dark:text-gray-500">{m.tipo}</p>
              </div>
            </div>
          </div>
          {m.descripcion && (
            <p className="mt-2 text-sm text-gray-600 line-clamp-2">{m.descripcion}</p>
          )}
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            {m.autorNombre && (
              <span className="rounded-full bg-green-50 dark:bg-green-900/30 px-2.5 py-0.5 text-green-700 dark:text-green-400 font-medium">
                👤 {m.autorNombre}
              </span>
            )}
            {m.asignaturaNombre && (
              <span className="rounded-full bg-sky-50 dark:bg-sky-900/30 px-2.5 py-0.5 text-sky-700 dark:text-sky-400 font-medium font-heading">
                📚 {m.asignaturaNombre}
              </span>
            )}
          </div>
          {m.urlRecurso && (
            <a
              href={m.urlRecurso}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-sm font-semibold text-sky-600 dark:text-sky-400 hover:text-sky-500 transition-colors"
            >
              Abrir recurso →
            </a>
          )}
          <div className="mt-4 flex gap-3 border-t border-gray-100 dark:border-navy-900 pt-3">
            <button
              onClick={() => onEdit(m)}
              className="text-xs font-bold text-navy-700 dark:text-gray-400 hover:text-navy-900 dark:hover:text-white transition-colors"
            >
              EDITAR
            </button>
            <button
              onClick={() => onDelete(m.id)}
              className="text-xs font-bold text-red-600 hover:text-red-500 transition-colors"
            >
              ELIMINAR
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
