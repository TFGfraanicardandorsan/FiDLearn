import { useEffect, useState } from 'react';
import { progresoApi } from '../../../../../api/endpoints';
import type { Progreso } from '../../../../../types';

export default function ProgresoPanel({ asignaturaId }: {asignaturaId: number}) {
  const progresoState = useState<Progreso | null>(null);
  const progreso = progresoState[0];
  const setProgreso = progresoState[1];

  useEffect(function () {
    if (!asignaturaId) return;
    progresoApi.getByAsignatura(asignaturaId).then(function (r: any) { setProgreso(r.data); }).catch(function () { });
  }, [asignaturaId]);

  if (!asignaturaId) return null;

  return (
    <div className="animate-in fade-in duration-300">
      <div className="mb-8">
        <h3 className="text-xl font-bold text-navy-900 dark:text-white">Seguimiento Académico</h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium">Analítica de rendimiento y participación</p>
      </div>

      {!progreso ? (
        <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
          <div className="text-4xl mb-4 opacity-30">📈</div>
          <p className="text-gray-500 dark:text-gray-400 font-medium">No hay suficientes datos para generar un informe de progreso</p>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-lg border border-gray-100 dark:border-navy-900 transition-all hover:shadow-xl">
              <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2 text-center md:text-left">Tareas Totales</p>
              <p className="text-4xl font-black text-navy-900 dark:text-white text-center md:text-left">{progreso.totalTareas}</p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-lg border border-gray-100 dark:border-navy-900 transition-all hover:shadow-xl">
              <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2 text-center md:text-left">Tareas Entregadas</p>
              <p className="text-4xl font-black text-sky-500 text-center md:text-left">{progreso.tareasEntregadas}</p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-lg border border-gray-100 dark:border-navy-900 transition-all hover:shadow-xl">
              <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2 text-center md:text-left">Nota Media</p>
              <p className="text-4xl font-black text-teal-500 text-center md:text-left">{progreso.promedioCalificaciones.toFixed(1)}</p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-lg border border-gray-100 dark:border-navy-900 transition-all hover:shadow-xl">
              <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2 text-center md:text-left">Clases Asistidas</p>
              <p className="text-4xl font-black text-amber-500 text-center md:text-left">{progreso.clasesAsistidas}<span className="text-sm font-bold text-gray-400 ml-1">/{progreso.totalClases}</span></p>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-navy-950 p-8 shadow-lg border border-gray-100 dark:border-navy-900 transition-colors">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h4 className="text-lg font-bold text-navy-900 dark:text-white">Progreso de la Asignatura</h4>
                <p className="text-xs text-gray-400 uppercase font-black tracking-widest mt-1">Porcentaje de avance estimado</p>
              </div>
            </div>

            <div className="space-y-8">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-bold text-navy-900 dark:text-gray-300">Progreso General</span>
                  <span className="text-xs font-black text-sky-500">{progreso.porcentajeProgreso.toFixed(0)}%</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-navy-900 p-0.5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-sky-500 to-teal-500 transition-all duration-1000 shadow-sm"
                    style={{ width: progreso.porcentajeProgreso + '%' }}
                  />
                </div>
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-bold text-navy-900 dark:text-gray-300">Ratio de Asistencia</span>
                  <span className="text-xs font-black text-amber-500">{progreso.porcentajeAsistencia.toFixed(0)}%</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-navy-900 p-0.5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-600 transition-all duration-1000 shadow-sm"
                    style={{ width: progreso.porcentajeAsistencia + '%' }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
