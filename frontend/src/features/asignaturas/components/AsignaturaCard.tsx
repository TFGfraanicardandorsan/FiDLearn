import { Link } from 'react-router-dom';
import type { Asignatura } from '../types';
import { courseVisual } from '../utils/courseVisual';
import { AppIcon } from '../../../shared/components/AppIcon';

type Props = {
  asignatura: Asignatura;
  /** Relación del usuario con la asignatura */
  membership: 'imparte' | 'inscrito' | null;
  canEnroll: boolean;
  enrolling: boolean;
  onEnroll: () => void;
  canDelete: boolean;
  onDelete: () => void;
};

export default function AsignaturaCard({ asignatura: a, membership, canEnroll, enrolling, onEnroll, canDelete, onDelete }: Props) {
  const visual = courseVisual(a.siglas || a.id);
  const profesores = a.profesoresDetalle ?? [];
  const canEnter = membership !== null || !canEnroll;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-navy-900 dark:bg-navy-950">
      <div className={`bg-gradient-to-br ${visual.gradient} px-5 pb-5 pt-4 text-white`}>
        <div className="flex items-start justify-between gap-3">
          <span className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-bold uppercase tracking-wider backdrop-blur-sm">{a.siglas}</span>
          {membership && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-navy-900 shadow-sm">
              <AppIcon name="check" className="h-3 w-3" /> {membership === 'imparte' ? 'Impartes' : 'Inscrito'}
            </span>
          )}
        </div>
        <h3 className="mt-6 line-clamp-2 text-lg font-bold leading-snug">
          {canEnter ? <Link to={`/asignaturas/${a.id}`} className="after:absolute after:inset-0 focus-visible:ring-white">{a.nombre}</Link> : a.nombre}
        </h3>
        {a.gradoNombre && <p className="mt-1 truncate text-sm text-white/75">{a.gradoNombre}</p>}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{a.descripcion || 'Sin descripción todavía.'}</p>

        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <li className="inline-flex items-center gap-1.5"><AppIcon name="map-pin" className="h-3.5 w-3.5" />{a.aula || 'Aula virtual'}</li>
          <li className="inline-flex items-center gap-1.5"><AppIcon name="users" className="h-3.5 w-3.5" />{a.estudianteIds?.length ?? 0} estudiantes</li>
        </ul>

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <div className="flex min-w-0 items-center">
            {profesores.length === 0 ? (
              <span className="text-xs italic text-slate-400">Sin profesorado asignado</span>
            ) : (
              <>
                <div className="flex -space-x-2">
                  {profesores.slice(0, 3).map((p) => (
                    <span key={p.id} title={`${p.nombre} ${p.apellido}`} className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold ring-2 ring-white dark:ring-navy-950 ${visual.soft}`}>
                      {p.nombre.charAt(0)}{p.apellido.charAt(0)}
                    </span>
                  ))}
                </div>
                <span className="ml-2 truncate text-xs text-slate-500 dark:text-slate-400">
                  {profesores.length === 1 ? `${profesores[0].nombre} ${profesores[0].apellido}` : `${profesores.length} docentes`}
                </span>
              </>
            )}
          </div>

          <div className="relative z-10 flex shrink-0 items-center gap-1">
            {canDelete && (
              <button type="button" onClick={onDelete} aria-label={`Eliminar ${a.nombre}`} title="Eliminar" className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20">
                <AppIcon name="trash" className="h-4 w-4" />
              </button>
            )}
            {canEnroll && membership === null ? (
              <button type="button" onClick={onEnroll} disabled={enrolling} className="rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-sky-600 disabled:opacity-60">
                {enrolling ? 'Inscribiendo…' : 'Inscribirme'}
              </button>
            ) : (
              <span aria-hidden="true" className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 transition group-hover:gap-2 dark:text-sky-400">
                Entrar <AppIcon name="chevron-right" className="h-3.5 w-3.5" />
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
