import { Link } from 'react-router-dom';
import type { Asignatura } from '../../asignaturas/types';

interface CoursesSectionProps {
  cursos: Asignatura[];
  canCreateCourse: boolean;
  isStudent?: boolean;
}

export function CoursesSection({ cursos, canCreateCourse, isStudent }: CoursesSectionProps) {
  return (
    <>
      <div className="mb-4 flex items-end justify-between gap-3">
        <div><h3 className="text-xl font-bold tracking-tight text-navy-900 dark:text-white">Mis asignaturas</h3><p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Accede a materiales, tareas y actividad de cada materia.</p></div>
        {canCreateCourse && (
          <Link
            to="/asignaturas/new"
            className="rounded-lg bg-sky-500 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-sky-600"
          >
            + Nueva asignatura
          </Link>
        )}
      </div>
      {cursos.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-navy-800 dark:bg-navy-950"><p className="font-semibold text-navy-900 dark:text-white">Todavía no hay asignaturas</p><p className="mx-auto mt-2 max-w-lg text-sm text-gray-500 dark:text-gray-400">{isStudent ? 'Tu centro debe asignarte a una materia. Si crees que falta alguna, consulta con tu profesor o secretaría.' : 'Crea una asignatura para empezar a añadir contenido.'}</p></div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cursos.map((c) => (
            <Link
              key={c.id}
              to={`/asignaturas/${c.id}`}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-lg dark:border-navy-900 dark:bg-navy-950 dark:hover:border-sky-700"
            >
              <div className="relative bg-gradient-to-br from-navy-900 via-navy-800 to-sky-700 p-5">
                <span className="mb-8 inline-flex rounded-lg bg-white/10 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-sky-100">{c.siglas}</span><h4 className="text-lg font-bold text-white">{c.nombre}</h4>{c.creadorNombre && <p className="mt-1 text-sm text-sky-200">{c.creadorNombre}</p>}
              </div>
              <div className="p-4">
                <p className="line-clamp-2 text-sm text-gray-600 dark:text-gray-400">
                  {c.descripcion || 'Consulta el contenido y la actividad de esta asignatura.'}
                </p>
                <div className="mt-4 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400"><span>{c.aula ? `Aula ${c.aula}` : 'Aula virtual'}</span><span className="font-bold text-sky-600 group-hover:text-sky-700 dark:text-sky-400">Entrar →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
