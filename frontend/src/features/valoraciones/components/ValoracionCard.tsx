import type { Valoracion } from '../types';
import { renderStars } from '../../../shared/utils/renderStarts';
import { formatDate } from '../../../shared/utils/formatters';

type Props = {
  valoracion: Valoracion;
  isAdmin: boolean;
  onDelete: (id: number) => void;
};

export default function ValoracionCard({ valoracion, isAdmin, onDelete }: Props) {
  return (
    <div className="rounded-xl bg-white dark:bg-navy-950 p-5 shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
      <div className="mb-3 flex items-start justify-between">
        <div>
          <p className="font-bold text-navy-900 dark:text-white">{valoracion.profesorNombre}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500">{valoracion.asignaturaNombre}</p>
        </div>
        <div className="text-right">
          <span className="text-lg text-amber-400">{renderStars(valoracion.puntuacion)}</span>
          <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase font-bold mt-1">{formatDate(valoracion.fechaCreacion)}</p>
        </div>
      </div>
      {valoracion.comentario && <p className="mb-3 text-sm text-navy-900 dark:text-gray-300 leading-relaxed font-medium">"{valoracion.comentario}"</p>}
      {valoracion.puntosMejora && (
        <div className="mb-4 rounded-lg bg-amber-50 dark:bg-amber-900/10 p-3 border border-amber-100 dark:border-amber-900/30">
          <p className="text-[10px] font-bold text-amber-700 dark:text-amber-500 mb-1 uppercase tracking-tighter">Puntos de mejora:</p>
          <p className="text-xs text-amber-600 dark:text-amber-400/80 italic">{valoracion.puntosMejora}</p>
        </div>
      )}
      <div className="flex items-center justify-between border-t border-gray-100 dark:border-navy-900 pt-3">
        <p className="text-[10px] text-gray-400 dark:text-gray-500 italic uppercase font-bold tracking-widest">Valoración anónima</p>
        {isAdmin && (
          <button onClick={() => onDelete(valoracion.id)} className="rounded bg-red-50 dark:bg-red-900/30 px-2 py-1 text-[10px] font-bold text-red-600 dark:text-red-400 hover:bg-red-100 transition uppercase">Eliminar</button>
        )}
      </div>
    </div>
  );
}
