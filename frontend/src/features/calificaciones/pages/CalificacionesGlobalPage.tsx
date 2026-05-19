import { Link } from 'react-router-dom';
import { useCalificacionesGlobal } from '../hooks/useCalificacionesGlobal';

export default function CalificacionesGlobalPage() {
  const { progreso, loading, totalCalificadas, promedioGlobal, calificadas } = useCalificacionesGlobal();

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Libro de Calificaciones</h2>
        <p className="text-gray-500 dark:text-gray-400">Resumen global de tus calificaciones en todos los cursos</p>
      </div>

      {/* Summary cards */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-white p-5 shadow-sm dark:bg-gray-800">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Promedio Global</p>
          <p className="mt-1 text-3xl font-bold text-indigo-600 dark:text-indigo-400">{promedioGlobal}</p>
        </div>
        <div className="rounded-xl bg-white p-5 shadow-sm dark:bg-gray-800">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Cursos Inscritos</p>
          <p className="mt-1 text-3xl font-bold text-gray-900 dark:text-white">{progreso.length}</p>
        </div>
        <div className="rounded-xl bg-white p-5 shadow-sm dark:bg-gray-800">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Entregas Totales</p>
          <p className="mt-1 text-3xl font-bold text-gray-900 dark:text-white">{calificadas.length}</p>
        </div>
        <div className="rounded-xl bg-white p-5 shadow-sm dark:bg-gray-800">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Calificadas</p>
          <p className="mt-1 text-3xl font-bold text-green-600 dark:text-green-400">{totalCalificadas}</p>
        </div>
      </div>

      {/* Per-course progress */}
      <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Progreso por Curso</h3>
      {progreso.length === 0 ? (
        <p className="rounded-xl bg-white p-8 text-center shadow-sm text-gray-500 dark:bg-gray-800 dark:text-gray-400">
          No estás inscrito en ningún curso
        </p>
      ) : (
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {progreso.map((p) => {
            const color =
              p.promedioCalificaciones >= 7
                ? 'text-green-600 dark:text-green-400'
                : p.promedioCalificaciones >= 5
                  ? 'text-yellow-600 dark:text-yellow-400'
                  : p.promedioCalificaciones > 0
                    ? 'text-red-600 dark:text-red-400'
                    : 'text-gray-400';
            return (
              <Link
                key={p.asignaturaId}
                to={`/asignaturas/${p.asignaturaId}`}
                className="rounded-xl bg-white p-5 shadow-sm transition hover:shadow-md dark:bg-gray-800"
              >
                <h4 className="mb-3 font-semibold text-gray-900 dark:text-white">{p.asignaturaNombre}</h4>

                {/* Progress bar */}
                <div className="mb-3">
                  <div className="mb-1 flex justify-between text-xs text-gray-500 dark:text-gray-400">
                    <span>Progreso</span>
                    <span>{Math.round(p.porcentajeProgreso)}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                    <div
                      className="h-2 rounded-full bg-indigo-500 transition-all"
                      style={{ width: `${p.porcentajeProgreso}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Promedio: </span>
                    <span className={`font-bold ${color}`}>{p.promedioCalificaciones || '-'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Entregas: </span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {p.tareasEntregadas}/{p.totalTareas}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Asistencia: </span>
                    <span className="font-medium text-gray-900 dark:text-white">{Math.round(p.porcentajeAsistencia)}%</span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Calificadas: </span>
                    <span className="font-medium text-gray-900 dark:text-white">{p.tareasCalificadas}</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Recent grades */}
      <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Calificaciones Recientes</h3>
      {calificadas.length === 0 ? (
        <p className="rounded-xl bg-white p-8 text-center shadow-sm text-gray-500 dark:bg-gray-800 dark:text-gray-400">
          Aún no tienes calificaciones
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl bg-white shadow-sm dark:bg-gray-800">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700">
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-300">Tarea</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-300">Fecha</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-300">Calificación</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-300">Comentario</th>
              </tr>
            </thead>
            <tbody>
              {calificadas.slice(0, 20).map((e) => {
                const noteColor =
                  (e.calificacion || 0) >= 7
                    ? 'text-green-600 dark:text-green-400'
                    : (e.calificacion || 0) >= 5
                      ? 'text-yellow-600 dark:text-yellow-400'
                      : 'text-red-600 dark:text-red-400';
                return (
                  <tr key={e.id} className="border-t border-gray-100 dark:border-gray-700">
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{e.tareaTitulo}</td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400">
                      {e.fechaEntrega ? e.fechaEntrega.substring(0, 10) : ''}
                    </td>
                    <td className={`px-4 py-3 font-bold ${noteColor}`}>{e.calificacion}</td>
                    <td className="max-w-xs truncate px-4 py-3 text-gray-500 dark:text-gray-400">
                      {e.comentarioProfesor || '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
