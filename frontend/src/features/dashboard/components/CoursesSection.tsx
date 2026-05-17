import { Link } from 'react-router-dom';
import type { Asignatura } from '../../asignaturas/types';

interface CoursesSectionProps {
  cursos: Asignatura[];
  canCreateCourse: boolean;
}

export function CoursesSection({ cursos, canCreateCourse }: CoursesSectionProps) {
  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-navy-900 dark:text-white">Mis Asignaturas</h3>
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
        <p className="rounded-xl bg-white p-8 text-center shadow-sm text-gray-500 dark:bg-navy-950 dark:text-gray-400">
          No hay asignaturas disponibles. Crea tu primera asignatura.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cursos.map((c) => (
            <Link
              key={c.id}
              to={`/asignaturas/${c.id}`}
              className="overflow-hidden rounded-xl bg-white shadow-sm transition hover:shadow-md dark:bg-navy-950"
            >
              <div className="bg-gradient-to-r from-navy-900 to-sky-500 p-4">
                <h4 className="text-lg font-bold text-white">{c.nombre}</h4>
                {c.creadorNombre && <p className="text-sky-200 text-sm">{c.creadorNombre}</p>}
              </div>
              <div className="p-4">
                <p className="line-clamp-2 text-sm text-gray-600 dark:text-gray-400">
                  {c.descripcion || 'Sin descripcion'}
                </p>
                <div className="mt-3 flex items-center justify-between text-xs text-gray-400 dark:text-gray-500">
                  <span>{c.estudianteIds ? c.estudianteIds.length : 0} estudiantes</span>
                  <span className="font-medium text-sky-600 dark:text-sky-400">Entrar &gt;</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
