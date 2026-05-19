import type { Asignatura } from '../../../types';
import type { Usuario } from '../../../../auth/types';
import { useAsignaturaProfesores } from '../hooks/useAsignaturaProfesores';

type Props = {
  asignatura: Asignatura | null;
  isAdmin: boolean;
  setAsignatura: (a: Asignatura) => void;
};

export default function PanelProfesor({ asignatura, isAdmin, setAsignatura }: Props) {
  const { profesorSearch, profesorResults, asignandoProfesor, searchProfesores,
    asignarProfesor,quitarProfesor } = useAsignaturaProfesores(asignatura, setAsignatura);

  if (!asignatura) return null;

   return (
    <div className="mb-6 rounded-2xl bg-gradient-to-r from-navy-900 to-navy-800 p-8 text-white shadow-xl relative overflow-hidden transition-all duration-300">
      
      {/* background glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-sky-500 opacity-5 rounded-full -mr-20 -mt-20 blur-3xl pointer-events-none" />

      {/* TITLE */}
      <h2 className="text-3xl font-bold font-heading">
        {asignatura.nombre}{' '}
        <span className="text-sm font-bold text-sky-400 uppercase tracking-widest ml-2">
          [{asignatura.siglas}]
        </span>
      </h2>

      {/* DESC */}
      <p className="mt-2 text-sky-100/80 max-w-2xl font-medium">
        {asignatura.descripcion || 'Sin descripcion'}
      </p>

      {/* STATS + ACTIONS */}
      <div className="mt-6 flex flex-wrap gap-3 items-center">

        <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold border border-white/10">
          👥 {asignatura.profesorIds?.length || 0} profesores
        </span>

        <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold border border-white/10">
          🎓 {asignatura.estudianteIds?.length || 0} estudiantes
        </span>

        {/* ADMIN PANEL */}
        {isAdmin && (
          <div className="relative flex items-center gap-2 ml-4">

            {/* INPUT */}
            <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-1 border border-white/10 focus-within:border-sky-500 transition-all">
              <svg
                className="w-3.5 h-3.5 text-sky-300"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>

              <input
                type="text"
                placeholder="Asignar profesor..."
                value={profesorSearch}
                onChange={(e) => {searchProfesores(e.target.value)}}
                className="bg-transparent border-none px-0 py-1 text-xs text-white placeholder-sky-200/50 focus:ring-0 w-40"
              />
            </div>

            {/* DROPDOWN */}
            {profesorResults.length > 0 && (
              <div className="absolute mt-8 z-10 w-64 rounded-lg bg-white shadow-lg border border-gray-200">
                {profesorResults.map((p: Usuario) => {
                  const alreadyAssigned =
                    asignatura.profesorIds.includes(p.id);
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between px-3 py-2 border-b last:border-b-0"
                    >
                      <span className="text-xs text-navy-900">
                        {p.nombre} {p.apellido}
                      </span>

                      <div className="flex gap-1">
                        <button
                          disabled={alreadyAssigned || asignandoProfesor}
                          className="ml-2 rounded bg-indigo-600 px-2 py-1 text-xs text-white hover:bg-indigo-700 disabled:bg-gray-300"
                          onClick={() => asignarProfesor(p)}
                        >
                          {alreadyAssigned ? 'Asignado' : 'Asignar'}
                        </button>

                        {alreadyAssigned && (
                          <button
                            disabled={asignandoProfesor}
                            className="ml-2 rounded bg-red-600 px-2 py-1 text-xs text-white hover:bg-red-700 disabled:bg-gray-300"
                            onClick={() => quitarProfesor(p)}
                          >
                            Quitar
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}