import type { Asignatura } from '../../../types';
import { useAsignaturaProfesores } from '../hooks/useAsignaturaProfesores';
import ProfesorPanel from './ProfesorPanel';
import { courseVisual } from '../../../utils/courseVisual';
import { AppIcon } from '../../../../../shared/components/AppIcon';

type Props = {
  asignatura: Asignatura;
  isAdmin: boolean;
  setAsignatura: (a: Asignatura) => void;
};

export default function EquipoDocente({ asignatura, isAdmin, setAsignatura }: Props) {
  const profesoresHook = useAsignaturaProfesores(asignatura, setAsignatura);
  const visual = courseVisual(asignatura.siglas || asignatura.id);
  const profesores = asignatura.profesoresDetalle ?? [];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-navy-900 dark:bg-navy-950">
      <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Equipo docente</h3>
      {isAdmin && <div className="mb-4"><ProfesorPanel asignatura={asignatura} profesores={profesoresHook} /></div>}
      {profesores.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">Todavía no hay docentes asignados.</p>
      ) : (
        <ul className="space-y-3">
          {profesores.map((p) => (
            <li key={p.id} className="flex items-center gap-3">
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${visual.soft}`}>{p.nombre.charAt(0)}{p.apellido.charAt(0)}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-navy-900 dark:text-white">{p.nombre} {p.apellido}</p>
                <a href={`mailto:${p.email}`} className="block truncate text-xs text-sky-600 hover:underline dark:text-sky-400">{p.email}</a>
              </div>
              {isAdmin && (
                <button type="button" disabled={profesoresHook.asignandoProfesor} onClick={() => void profesoresHook.quitarProfesor(p)}
                  aria-label={`Quitar a ${p.nombre} ${p.apellido}`} title="Quitar de la asignatura"
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50 dark:hover:bg-red-900/20">
                  <AppIcon name="x" className="h-4 w-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
