import { useEffect, useState } from 'react';
import Loading from '../../../shared/components/Loading';
import { seguimientoApi } from '../api/seguimiento';
import type { RiesgoAlumno } from '../types';
import RiesgoAlumnoList from './RiesgoAlumnoList';

/** Pestaña "Alumnos en riesgo" dentro de una asignatura (profesorado y administración). */
export default function RiesgoAsignaturaPanel({ asignaturaId }: { asignaturaId: number }) {
  const [alumnos, setAlumnos] = useState<RiesgoAlumno[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    seguimientoApi.porAsignatura(asignaturaId)
      .then((r) => setAlumnos(r.data))
      .catch((err) => setError(err?.response?.status === 403
        ? 'Solo el profesorado de esta asignatura puede ver su seguimiento.'
        : 'No hemos podido calcular el seguimiento.'));
  }, [asignaturaId]);

  if (error) return <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-300">{error}</div>;
  if (!alumnos) return <Loading />;
  if (alumnos.length === 0) return <p className="text-sm text-slate-500">Esta asignatura aún no tiene estudiantes matriculados.</p>;
  return <RiesgoAlumnoList alumnos={alumnos} allowAll />;
}
