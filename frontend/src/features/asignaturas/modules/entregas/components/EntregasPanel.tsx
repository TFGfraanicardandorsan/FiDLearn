import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { entregasApi } from '../api/entregas';
import { valoracionesApi } from '../../../../valoraciones/api/valoraciones';
import type { Entrega } from '../types';
import type { Valoracion } from '../../../../valoraciones/types';

// Auxiliar estrellas
function renderStars(n: number) {
  var stars = [];
  for (var i = 0; i < 5; i++) {
    stars.push(i < n ? '*' : '-');
  }
  return stars.join('');
}

export default function EntregasPanel({ asignaturaId, isEstudiante, profesoresIds }: { asignaturaId: number; isEstudiante: boolean; profesoresIds: number[] }) {
  const [misEntregas, setMisEntregas] = useState<Entrega[]>([]);
  const [valoraciones, setValoraciones] = useState<Valoracion[]>([]);
  const [showValForm, setShowValForm] = useState(false);
  const [valForm, setValForm] = useState({ puntuacion: 5, comentario: '', puntosMejora: '', profesorId: 0 });
  const [valError, setValError] = useState('');
  const [valSaving, setValSaving] = useState(false);
  const [loading, setLoading] = useState(false);

  function loadCalificaciones() {
    setLoading(true);
    Promise.all([
      entregasApi.getMisEntregas().then(function (r) { setMisEntregas(r.data); }).catch(function () { setMisEntregas([]); }),
      valoracionesApi.getByAsignatura(asignaturaId).then(function (r: { data: Valoracion[] }) { setValoraciones(r.data); }).catch(function () { setValoraciones([]); }),
    ]).finally(function () {
      setLoading(false);
    });
  }

  useEffect(function () {
    loadCalificaciones();
  }, [asignaturaId]);

  function handleCreateValoracion(e: FormEvent) {
    e.preventDefault();
    setValSaving(true);
    setValError('');
    valoracionesApi.create({
      puntuacion: valForm.puntuacion,
      comentario: valForm.comentario,
      puntosMejora: valForm.puntosMejora,
      profesorId: valForm.profesorId,
      asignaturaId,
    })
      .then(function () {
        setShowValForm(false);
        setValForm({ puntuacion: 5, comentario: '', puntosMejora: '', profesorId: 0 });
        setValError('');
        loadCalificaciones();
      })
      .catch(function (err: any) {
        var msg = (err.response && err.response.data && err.response.data.message) || 'Error al enviar valoracion';
        setValError(msg);
      })
      .finally(function () {
        setValSaving(false);
      });
  }

  var entregasCalificadas = misEntregas.filter(function (entrega) { return entrega.calificacion !== null; });

  return (
    <div className="animate-in fade-in duration-300">
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-xl font-bold text-navy-900 dark:text-white">Panel de Calificaciones</h3>
      </div>

      {entregasCalificadas.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 mb-8 transition-colors">
          <div className="text-4xl mb-4 opacity-30">🏆</div>
          <p className="text-gray-500 dark:text-gray-400 font-medium">Aún no tienes calificaciones registradas</p>
        </div>
      ) : (
        <div className="mb-10 overflow-hidden rounded-2xl bg-white dark:bg-navy-950 shadow-lg border border-gray-100 dark:border-navy-900 transition-colors">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-navy-900">
            <thead className="bg-navy-50 dark:bg-navy-900/50">
              <tr>
                <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Tarea / Actividad</th>
                <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Fecha</th>
                <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Nota</th>
                <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Feedback</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-navy-900">
              {entregasCalificadas.map(function (entrega) {
                return (
                  <tr key={entrega.id} className="hover:bg-sky-50/30 dark:hover:bg-sky-900/10 transition-colors">
                    <td className="px-6 py-4 text-sm font-bold text-navy-900 dark:text-white">{entrega.tareaTitulo}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 font-medium">{new Date(entrega.fechaEntrega).toLocaleDateString('es-ES')}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center justify-center min-w-[3rem] px-2 py-1 rounded-lg bg-sky-500 text-white font-bold text-sm shadow-sm shadow-sky-500/20">{entrega.calificacion}</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400 max-w-xs">{entrega.comentarioProfesor || <span className="italic opacity-50">Sin comentarios</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-12 mb-8 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-navy-900 dark:text-white">Flash-Feedback de Profesores</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium">Comparte tu opinión de forma 100% anónima para ayudar a mejorar el curso</p>
        </div>
        {isEstudiante && (
          <button onClick={function () { setShowValForm(!showValForm); setValError(''); }} className="rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-teal-500/20 hover:bg-teal-600 transition-all transform hover:-translate-y-0.5">
            {showValForm ? 'Cancelar' : '+ Valorar profesor'}
          </button>
        )}
      </div>

      {showValForm && isEstudiante && (
        <form onSubmit={handleCreateValoracion} className="mb-8 space-y-6 rounded-2xl bg-white dark:bg-navy-950 p-8 shadow-xl border border-teal-100 dark:border-navy-900 transition-colors animate-in zoom-in-95 duration-200">
          <div className="flex items-center gap-3 rounded-xl bg-teal-50 dark:bg-teal-900/10 p-4 text-sm text-teal-700 dark:text-teal-400 border border-teal-100 dark:border-teal-900/20 font-medium">
            <span className="text-xl">🔒</span>
            <span>Tu valoración es estricatmente <strong>anónima</strong>. Solo estudiantes matriculados pueden participar.</span>
          </div>

          {valError && (
            <div className="rounded-xl bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-700 dark:text-red-400 border border-red-200 dark:border-red-900/30 font-bold">{valError}</div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Profesor a valorar</label>
                <select value={valForm.profesorId} onChange={function (e) { setValForm(Object.assign({}, valForm, { profesorId: Number(e.target.value) })); }} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-all">
                  <option value={0} disabled>Seleccionar docente...</option>
                  {profesoresIds.map(function (pid) {
                    return <option key={pid} value={pid}>{'Profesor #' + pid}</option>;
                  })}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Tu calificación: <span className="text-teal-500 dark:text-teal-400 ml-2">{renderStars(valForm.puntuacion)}</span></label>
                <input type="range" min={1} max={5} value={valForm.puntuacion} onChange={function (e) { setValForm(Object.assign({}, valForm, { puntuacion: Number(e.target.value) })); }} className="w-full h-2 bg-gray-200 dark:bg-navy-900 rounded-lg appearance-none cursor-pointer accent-teal-500" />
                <div className="flex justify-between text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-tighter"><span>Mejorable</span><span>Excelente</span></div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Comentarios generales</label>
                <textarea value={valForm.comentario} onChange={function (e) { setValForm(Object.assign({}, valForm, { comentario: e.target.value })); }} rows={3} placeholder="Describe tu experiencia..." className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-all font-medium text-sm" />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Propuestas de mejora (Opcional)</label>
            <textarea value={valForm.puntosMejora} onChange={function (e) { setValForm(Object.assign({}, valForm, { puntosMejora: e.target.value })); }} rows={2} placeholder="Sugerencias constructivas sobre metodología, materiales..." className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-all font-medium text-sm" />
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-4 border-t border-gray-100 dark:border-navy-900">
            <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest italic">
              <span>⚠️</span> Los envíos pasan por un filtro ético automático
            </div>
            <button type="submit" disabled={valSaving} className="w-full md:w-auto rounded-xl bg-sky-500 px-8 py-2.5 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 disabled:opacity-50 transition-all transform hover:-translate-y-0.5">
              {valSaving ? 'Enviando...' : 'Enviar valoración anónima'}
            </button>
          </div>
        </form>
      )}

      {valoraciones.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
          <div className="text-4xl mb-4 opacity-30">⭐️</div>
          <p className="text-gray-500 dark:text-gray-400 font-medium">Aún no hay valoraciones públicas para el cuerpo docente</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {valoraciones.map(function (v) {
            return (
              <div key={v.id} className="group rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-sm border border-gray-100 dark:border-navy-900 transition-all hover:shadow-lg hover:-translate-y-1">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="font-bold text-navy-900 dark:text-white">{v.profesorNombre}</p>
                    <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mt-0.5">{v.fechaCreacion ? new Date(v.fechaCreacion).toLocaleDateString('es-ES') : ''}</p>
                  </div>
                  <span className="text-teal-500 bg-teal-50 dark:bg-teal-900/20 px-2 py-0.5 rounded-lg text-sm">{renderStars(v.puntuacion)}</span>
                </div>
                {v.comentario && <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed italic mb-4">"{v.comentario}"</p>}
                {v.puntosMejora && (
                  <div className="rounded-xl bg-navy-50 dark:bg-navy-900/50 p-3 mb-2 border border-navy-100 dark:border-navy-800">
                    <p className="text-[10px] font-extrabold text-teal-600 dark:text-teal-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5"><svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg> Sugerencia de mejora</p>
                    <p className="text-xs text-navy-900 dark:text-gray-300 font-medium">{v.puntosMejora}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
