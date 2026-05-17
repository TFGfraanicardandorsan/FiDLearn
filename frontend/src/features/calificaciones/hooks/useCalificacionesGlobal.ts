import { useEffect, useState } from 'react';
import { progresoApi } from '../../asignaturas/modules/progreso/api/progreso';
import type { Progreso } from '../../asignaturas/modules/progreso/types';
import { entregasApi } from '../../asignaturas/modules/entregas/api/entregas';
import type { Entrega } from '../../asignaturas/modules/entregas/types';


export function useCalificacionesGlobal() {
  const [progreso, setProgreso] = useState<Progreso[]>([]);
  const [entregas, setEntregas] = useState<Entrega[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      progresoApi.getGlobal().catch(() => ({ data: [] })),
      entregasApi.getMisEntregas().catch(() => ({ data: [] })),
    ]).then((results) => {
      setProgreso(results[0].data);
      setEntregas(results[1].data);
    }).finally(() => setLoading(false));
  }, []);

  // Calculate global averages
  let totalCalificadas = 0;
  let sumaCalificaciones = 0;
  progreso.forEach((p) => {
    if (p.tareasCalificadas > 0) {
      totalCalificadas += p.tareasCalificadas;
      sumaCalificaciones += p.promedioCalificaciones * p.tareasCalificadas;
    }
  });
  const promedioGlobal = totalCalificadas > 0 ? Math.round((sumaCalificaciones / totalCalificadas) * 100) / 100 : 0;

  // Recent graded submissions
  const calificadas = entregas
    .filter((e) => e.calificacion !== null && e.calificacion !== undefined)
    .sort((a, b) => (a.fechaEntrega > b.fechaEntrega ? -1 : 1));

  return {
    progreso,
    entregas,
    loading,
    totalCalificadas,
    promedioGlobal,
    calificadas,
  };
}
