import type { Asignatura } from '../../../types';
import type { Usuario } from '../../../../auth/types';
import { AppIcon } from '../../../../../shared/components/AppIcon';

type ProfesoresHook = {
  profesorSearch: string;
  profesorResults: Usuario[];
  asignandoProfesor: boolean;
  searchProfesores: (value: string) => void;
  asignarProfesor: (p: Usuario) => Promise<unknown>;
};

type Props = { asignatura: Asignatura; profesores: ProfesoresHook };

/** Buscador para que administración asigne profesorado a la asignatura. */
export default function ProfesorPanel({ asignatura, profesores }: Props) {
  const { profesorSearch, profesorResults, asignandoProfesor, searchProfesores, asignarProfesor } = profesores;
  return (
    <div className="relative">
      <label htmlFor="asignar-profesor" className="sr-only">Asignar profesor</label>
      <div className="relative">
        <AppIcon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input id="asignar-profesor" type="search" autoComplete="off" value={profesorSearch} onChange={(e) => searchProfesores(e.target.value)}
          placeholder="Añadir docente (escribe 3 letras)…"
          className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 dark:border-navy-800 dark:bg-navy-900 dark:text-white" />
      </div>
      {profesorResults.length > 0 && (
        <ul className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-xl dark:border-navy-800 dark:bg-navy-950">
          {profesorResults.map((p) => {
            const assigned = asignatura.profesorIds.includes(p.id);
            return (
              <li key={p.id}>
                <button type="button" disabled={assigned || asignandoProfesor} onClick={() => void asignarProfesor(p)}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition hover:bg-slate-50 disabled:cursor-default disabled:opacity-60 dark:hover:bg-navy-900">
                  <span className="min-w-0"><span className="block truncate font-medium text-navy-900 dark:text-white">{p.nombre} {p.apellido}</span><span className="block truncate text-xs text-slate-500">{p.email}</span></span>
                  <span className={`shrink-0 text-xs font-bold ${assigned ? 'text-slate-400' : 'text-sky-600'}`}>{assigned ? 'Ya asignado' : 'Añadir'}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
