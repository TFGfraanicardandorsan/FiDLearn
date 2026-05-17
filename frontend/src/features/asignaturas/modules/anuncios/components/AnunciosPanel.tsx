import { useEffect, useState, type FormEvent } from 'react';
import { anunciosApi } from '../../../../anuncios/api/anuncios';
import type { Anuncio } from '../../../../anuncios/types';
import type { Grado } from '../../../../grados/types';
import type { Grupo } from './../../grupos/types';

type Props = {
  asignaturaId: number;
  canManageContent: boolean;
  gradosList: Grado[];
  grupos: Grupo[];
};

export default function AnunciosPanel({ asignaturaId, canManageContent, gradosList, grupos }: Props) {
  const anunciosState = useState<Anuncio[]>([]);
  const anuncios = anunciosState[0];
  const setAnuncios = anunciosState[1];

  const showAnuncioFormState = useState(false);
  const showAnuncioForm = showAnuncioFormState[0];
  const setShowAnuncioForm = showAnuncioFormState[1];

  const anuncioFormState = useState({ titulo: '', contenido: '', importante: false,
    tipoDestino: 'asignatura', gradoId: '', grupoId: '', esGeneral: false,
  });
  const anuncioForm = anuncioFormState[0];
  const setAnuncioForm = anuncioFormState[1];

  useEffect(function () {
    if (!asignaturaId) return;
    loadAnuncios();
  }, [asignaturaId]);

  function loadAnuncios() {
    anunciosApi.getByAsignatura(asignaturaId).then(function (r) { setAnuncios(r.data); }).catch(function () { });
  }

  function handleCreateAnuncio(e: FormEvent) {
    e.preventDefault();
    const payload: any = {
      titulo: anuncioForm.titulo,
      contenido: anuncioForm.contenido,
      importante: anuncioForm.importante
    };
    if (anuncioForm.tipoDestino === 'general') {
      payload.esGeneral = true;
    } else if (anuncioForm.tipoDestino === 'grado') {
      payload.gradoId = anuncioForm.gradoId ? Number(anuncioForm.gradoId) : undefined;
    } else if (anuncioForm.tipoDestino === 'grupo') {
      payload.grupoId = anuncioForm.grupoId ? Number(anuncioForm.grupoId) : undefined;
    } else {
      payload.asignaturaId = asignaturaId;
    }
    anunciosApi.create(payload)
      .then(function () {
        setShowAnuncioForm(false);
        setAnuncioForm({ titulo: '', contenido: '', importante: false, tipoDestino: 'asignatura', gradoId: '', grupoId: '', esGeneral: false });
        loadAnuncios();
      });
  }

  if (!asignaturaId) return null;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-xl font-bold text-navy-900 dark:text-white">Anuncios de la asignatura</h3>
        {canManageContent && (
          <button
            onClick={function () { setShowAnuncioForm(!showAnuncioForm); }}
            className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5"
          >
            {showAnuncioForm ? 'Cancelar' : '+ Nuevo anuncio'}
          </button>
        )}
      </div>
      {showAnuncioForm && (
        <form onSubmit={handleCreateAnuncio} className="mb-8 space-y-4 rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-lg border border-gray-100 dark:border-navy-900 transition-colors">
          <input type="text" value={anuncioForm.titulo} onChange={function (e) { setAnuncioForm(Object.assign({}, anuncioForm, { titulo: e.target.value })); }} placeholder="Título del anuncio..." required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all" />
          <textarea value={anuncioForm.contenido} onChange={function (e) { setAnuncioForm(Object.assign({}, anuncioForm, { contenido: e.target.value })); }} placeholder="Contenido informativo..." rows={4} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all" />
          <div className="flex items-center gap-3 px-1">
            <input type="checkbox" id="importante-check" checked={anuncioForm.importante} onChange={function (e) { setAnuncioForm(Object.assign({}, anuncioForm, { importante: e.target.checked })); }} className="rounded border-gray-300 text-sky-500 focus:ring-sky-500" />
            <label htmlFor="importante-check" className="text-sm font-bold text-navy-900 dark:text-gray-300">Marcar como urgente</label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1.5">Destinatario</label>
              <select value={anuncioForm.tipoDestino} onChange={function (e) { setAnuncioForm(Object.assign({}, anuncioForm, { tipoDestino: e.target.value })); }} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all">
                <option value="asignatura">Esta Asignatura</option>
                <option value="grado">Todo el Grado</option>
                <option value="grupo">Un Grupo específico</option>
                <option value="general">Global (Todos)</option>
              </select>
            </div>
            {anuncioForm.tipoDestino === 'grado' && (
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1.5">Grado</label>
                <select value={anuncioForm.gradoId} onChange={function (e) { setAnuncioForm(Object.assign({}, anuncioForm, { gradoId: e.target.value })); }} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all">
                  <option value="">Selecciona grado</option>
                  {gradosList.map(function (g) { return <option key={g.id} value={g.id}>{g.nombre} ({g.cursoAcademico})</option>; })}
                </select>
              </div>
            )}
            {anuncioForm.tipoDestino === 'grupo' && (
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1.5">Grupo</label>
                <select value={anuncioForm.grupoId} onChange={function (e) { setAnuncioForm(Object.assign({}, anuncioForm, { grupoId: e.target.value })); }} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all">
                  <option value="">Selecciona grupo</option>
                  {grupos.map(function (gr) { return <option key={gr.id} value={gr.id}>{gr.nombre} ({gr.tipo})</option>; })}
                </select>
              </div>
            )}
          </div>
          <button type="submit" className="w-full md:w-auto rounded-xl bg-sky-500 px-8 py-2.5 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5">Publicar ahora</button>
        </form>
      )}
      {anuncios.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
          <div className="text-4xl mb-4 opacity-30">📢</div>
          <p className="text-gray-500 dark:text-gray-400 font-medium">No hay anuncios publicados en este curso</p>
        </div>
      ) : (
        <div className="space-y-4">
          {anuncios.map(function (a) {
            let destino = '';
            if (a.esGeneral) destino = 'Global';
            else if (a.gradoNombre) destino = 'Grado: ' + a.gradoNombre;
            else if (a.grupoNombre) destino = 'Grupo: ' + a.grupoNombre;
            else if (a.asignaturaNombre) destino = 'Esta asignatura';
            return (
              <div key={a.id} className={'rounded-xl bg-white dark:bg-navy-950 p-6 shadow-sm border border-gray-100 dark:border-navy-900 transition-all hover:shadow-md ' + (a.importante ? 'border-l-4 border-l-sky-500 dark:border-l-sky-500' : 'border-l-4 border-l-transparent')}>
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      {a.importante && <span className="text-[10px] font-bold uppercase py-0.5 px-2 rounded bg-sky-100 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800">Urgente</span>}
                      <h4 className="font-bold text-navy-900 dark:text-white truncate">{a.titulo}</h4>
                    </div>
                    <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">{a.autorNombre} · {new Date(a.fechaCreacion).toLocaleString('es-ES')}</p>
                    <div className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-bold text-sky-600 dark:text-sky-400 uppercase tracking-tighter bg-sky-50 dark:bg-sky-900/20 px-2 py-1 rounded-lg border border-sky-100 dark:border-sky-900/50">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                      {destino}
                    </div>
                  </div>
                  {canManageContent && (
                    <button
                      onClick={function () { if(confirm('¿Eliminar este anuncio?')) anunciosApi.delete(a.id).then(loadAnuncios); }}
                      className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
                      title="Eliminar anuncio"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  )}
                </div>
                <p className="mt-4 text-sm text-navy-900 dark:text-gray-300 whitespace-pre-wrap leading-relaxed border-t border-gray-50 dark:border-navy-900 pt-4">{a.contenido}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
