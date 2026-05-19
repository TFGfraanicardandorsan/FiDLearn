import { useEffect, useState } from 'react';
import { clasesApi } from '../../../../clases/api/clases';
import type { Clase } from '../../../../clases/types';

type Props = {
  asignaturaId: number;
  canManageContent: boolean;
  aula?: string;
  siglas?: string;
};

export default function HorariosPanel({ asignaturaId, canManageContent, aula, siglas }: Props) {
    
  const clasesState = useState<Clase[]>([]);
  const clases = clasesState[0];
  const setClases = clasesState[1];

  useEffect(function () {
    if (!asignaturaId) return;
    clasesApi.getAll().then(function (r) {
      setClases(r.data.filter(function (c) { return c.asignaturaId === asignaturaId; }));
    }).catch(function () {
      setClases([]);
    });
  }, [asignaturaId]);

  function handleDownloadPdf() {
    const endpoint = canManageContent ? clasesApi.descargarHorarioCompletoPdf(asignaturaId)
      : clasesApi.descargarHorarioPdf(asignaturaId);
    endpoint.then(function (response) {
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'horario_' + (siglas || asignaturaId) + '.pdf';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    }).catch(function () {
      alert('Error al descargar el PDF de horario');
    });
  }

  if (!asignaturaId) return null;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-xl font-bold text-navy-900 dark:text-white">Horarios de clases</h3>
        <button
          onClick={handleDownloadPdf}
          className="flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3M3 17v3a2 2 0 002 2h14a2 2 0 002-2v-3" /></svg>
          Exportar PDF
        </button>
      </div>
      {clases.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
          <div className="text-4xl mb-4 opacity-30">🗓️</div>
          <p className="text-gray-500 dark:text-gray-400 font-medium">No se han definido horarios para esta asignatura aún</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl bg-white dark:bg-navy-950 shadow-lg border border-gray-100 dark:border-navy-900 transition-colors">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-navy-900">
            <thead className="bg-navy-50 dark:bg-navy-900/50">
              <tr>
                <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Instructor</th>
                <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Aula / Espacio</th>
                <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Inicio</th>
                <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Fin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-navy-900">
              {clases.map(function (c) {
                return (
                  <tr key={c.id} className="hover:bg-sky-50/30 dark:hover:bg-sky-900/10 transition-colors">
                    <td className="px-6 py-4 text-sm font-bold text-navy-900 dark:text-white">{c.profesorNombre}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 font-medium">
                      <span className="flex items-center gap-1.5">
                        <svg className="w-3.5 h-3.5 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                        {aula || '-'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-navy-900 dark:text-white">
                      <span className="bg-gray-100 dark:bg-navy-800 px-2 py-1 rounded text-xs">{c.horaComienzo}</span>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-navy-900 dark:text-white">
                      <span className="bg-gray-100 dark:bg-navy-800 px-2 py-1 rounded text-xs">{c.horaFin}</span>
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
