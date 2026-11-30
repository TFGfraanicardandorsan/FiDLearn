import { Link } from 'react-router-dom';
import type { Asignatura } from '../types';
import { courseVisual } from '../utils/courseVisual';
import { AppIcon } from '../../../shared/components/AppIcon';

type Props = {
  asignatura: Asignatura;
  canEdit: boolean;
  onEdit: () => void;
};

export default function CourseHeader({ asignatura: a, canEdit, onEdit }: Props) {
  const visual = courseVisual(a.siglas || a.id);
  return (
    <header className={`relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br ${visual.gradient} p-6 text-white shadow-lg sm:p-8`}>
      <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
      <div className="relative">
        <nav aria-label="Ruta" className="mb-4 flex items-center gap-1.5 text-sm text-white/75">
          <Link to="/asignaturas" className="inline-flex items-center gap-1.5 font-semibold transition hover:text-white"><AppIcon name="arrow-left" className="h-4 w-4" /> Asignaturas</Link>
          {a.gradoNombre && <><span aria-hidden="true">/</span><span className="truncate">{a.gradoNombre}</span></>}
        </nav>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <span className="inline-flex rounded-lg bg-white/15 px-2.5 py-1 text-xs font-bold uppercase tracking-wider">{a.siglas}</span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">{a.nombre}</h1>
          </div>
          {canEdit && (
            <button type="button" onClick={onEdit} className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur-sm transition hover:bg-white/25">
              <AppIcon name="edit" className="h-4 w-4" /> Editar
            </button>
          )}
        </div>

        <ul className="mt-5 flex flex-wrap gap-2 text-xs font-semibold">
          <li className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5"><AppIcon name="map-pin" className="h-3.5 w-3.5" />{a.aula || 'Aula virtual'}</li>
          <li className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5"><AppIcon name="school" className="h-3.5 w-3.5" />{a.profesorIds?.length ?? 0} docentes</li>
          <li className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5"><AppIcon name="users" className="h-3.5 w-3.5" />{a.estudianteIds?.length ?? 0} estudiantes</li>
          {a.url && (
            <li><a href={a.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-navy-900 transition hover:bg-sky-50"><AppIcon name="link" className="h-3.5 w-3.5" />Web de la asignatura</a></li>
          )}
        </ul>
      </div>
    </header>
  );
}
