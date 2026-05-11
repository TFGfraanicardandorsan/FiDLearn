import { useEffect, useState, type FormEvent } from 'react';
import { foroApi } from '../../../../../api/endpoints';
import type { ForoTema, ForoRespuesta } from '../../../../../types';

interface Props {
  asignaturaId: number;
  canManageContent: boolean;
  isEstudiante?: boolean;
}

export default function ForoPanel({ asignaturaId, canManageContent }: Props) {
  var temasState = useState<ForoTema[]>([]);
  var temas = temasState[0];
  var setTemas = temasState[1];
  var showTemaFormState = useState(false);
  var showTemaForm = showTemaFormState[0];
  var setShowTemaForm = showTemaFormState[1];
  var temaFormState = useState({ titulo: '', contenido: '' });
  var temaForm = temaFormState[0];
  var setTemaForm = temaFormState[1];
  var selectedTemaState = useState<ForoTema | null>(null);
  var selectedTema = selectedTemaState[0];
  var setSelectedTema = selectedTemaState[1];
  var respuestaFormState = useState('');
  var respuestaForm = respuestaFormState[0];
  var setRespuestaForm = respuestaFormState[1];

  useEffect(function () {
    if (!asignaturaId) return;
    foroApi.getTemasByAsignatura(asignaturaId).then(function (r) { setTemas(r.data); }).catch(function () { });
  }, [asignaturaId]);

  function loadTemas() { foroApi.getTemasByAsignatura(asignaturaId).then(function (r) { setTemas(r.data); }); }

  function handleCreateTema(e: FormEvent) {
    e.preventDefault();
    foroApi.createTema(Object.assign({}, temaForm, { asignaturaId: asignaturaId }))
      .then(function () { setShowTemaForm(false); setTemaForm({ titulo: '', contenido: '' }); loadTemas(); });
  }

  function handleSelectTema(t: ForoTema) {
    foroApi.getTemaById(t.id).then(function (res) { setSelectedTema(res.data); });
  }

  function handleCreateRespuesta(e: FormEvent) {
    e.preventDefault();
    const currentTema = selectedTema;
    if (!currentTema) return;
    foroApi.createRespuesta({ contenido: respuestaForm, temaId: currentTema.id })
      .then(function () { setRespuestaForm(''); handleSelectTema(currentTema); });
  }

  if (!asignaturaId) return null;

  return (
    <div>
      {/* FORO: Lista y detalle */}
      {!selectedTema && (
        <div className="animate-in fade-in duration-300">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-xl font-bold text-navy-900 dark:text-white">Foro de discusión</h3>
            <button
              onClick={function () { setShowTemaForm(!showTemaForm); }}
              className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5"
            >
              {showTemaForm ? 'Cancelar' : '+ Nuevo tema'}
            </button>
          </div>

          {showTemaForm && (
            <form onSubmit={handleCreateTema} className="mb-8 space-y-4 rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-lg border border-gray-100 dark:border-navy-900 transition-colors animate-in fade-in slide-in-from-top-4">
              <input type="text" value={temaForm.titulo} onChange={function (e) { setTemaForm(Object.assign({}, temaForm, { titulo: e.target.value })); }} placeholder="Título del debate..." required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
              <textarea value={temaForm.contenido} onChange={function (e) { setTemaForm(Object.assign({}, temaForm, { contenido: e.target.value })); }} placeholder="Inicia la conversación..." rows={4} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
              <button type="submit" className="w-full md:w-auto rounded-xl bg-sky-500 px-8 py-2.5 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5">Abrir debate</button>
            </form>
          )}

          {temas.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
              <div className="text-4xl mb-4 opacity-30">💬</div>
              <p className="text-gray-500 dark:text-gray-400 font-medium">No hay temas abiertos en este foro todavía</p>
            </div>
          ) : (
            <div className="space-y-3">
              {temas.map(function (t) {
                return (
                  <div key={t.id} className="group flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl bg-white dark:bg-navy-950 p-5 shadow-sm border border-gray-100 dark:border-navy-900 transition-all hover:shadow-md hover:border-sky-200 cursor-pointer" onClick={function () { handleSelectTema(t); }}>
                    <div className="flex-1 min-w-0 flex items-center gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-navy-50 dark:bg-navy-900 flex items-center justify-center text-sky-500">
                        {t.fijado ? '📌' : '💬'}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-navy-900 dark:text-white truncate">{t.titulo}</h4>
                        <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mt-0.5">{t.autorNombre} · {new Date(t.fechaCreacion).toLocaleString('es-ES')}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 pl-14 md:pl-0">
                      <div className="text-right">
                        <p className="text-xs font-bold text-navy-900 dark:text-white">{t.totalRespuestas}</p>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">respuestas</p>
                      </div>
                      <div className="w-8 h-8 rounded-lg bg-gray-50 dark:bg-navy-900 flex items-center justify-center text-gray-400 group-hover:bg-sky-500 group-hover:text-white transition-all">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {selectedTema && (
        <div className="animate-in fade-in slide-in-from-left-4 duration-300">
          <button onClick={function () { setSelectedTema(null); }} className="mb-6 flex items-center gap-2 text-xs font-bold text-sky-500 hover:text-sky-600 transition-colors bg-sky-50 dark:bg-sky-900/20 px-4 py-2 rounded-xl border border-sky-100 dark:border-sky-900/50">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Volver al foro
          </button>
          <div className="mb-8 rounded-2xl bg-white dark:bg-navy-950 p-8 shadow-lg border border-gray-100 dark:border-navy-900 transition-colors">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-full bg-navy-50 dark:bg-navy-900 flex items-center justify-center text-xl shadow-inner">👤</div>
              <div>
                <h3 className="text-xl font-bold text-navy-900 dark:text-white">{selectedTema.titulo}</h3>
                <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">{selectedTema.autorNombre} · {new Date(selectedTema.fechaCreacion).toLocaleString('es-ES')}</p>
              </div>
            </div>
            <p className="text-sm text-navy-900 dark:text-gray-300 leading-relaxed whitespace-pre-wrap border-t border-gray-50 dark:border-navy-900/50 pt-6">{selectedTema.contenido}</p>
          </div>

          <div className="mb-6 flex items-center gap-3">
            <h4 className="text-lg font-bold text-navy-900 dark:text-white">Respuestas</h4>
            <span className="bg-sky-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">{selectedTema.respuestas ? selectedTema.respuestas.length : 0}</span>
          </div>

          <div className="space-y-4 mb-8">
            {selectedTema.respuestas && selectedTema.respuestas.map(function (r: ForoRespuesta) {
              return (
                <div key={r.id} className="rounded-xl bg-gray-50 dark:bg-navy-900/30 p-5 border border-transparent dark:border-navy-900 transition-colors">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-bold text-navy-900 dark:text-white">{r.autorNombre}</p>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{new Date(r.fechaCreacion).toLocaleString('es-ES')}</p>
                  </div>
                  <p className="text-sm text-navy-900 dark:text-gray-400 whitespace-pre-wrap leading-relaxed">{r.contenido}</p>
                </div>
              );
            })}
          </div>

          <form onSubmit={handleCreateRespuesta} className="space-y-4 rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-lg border border-gray-100 dark:border-navy-900 transition-colors">
            <textarea value={respuestaForm} onChange={function (e) { setRespuestaForm(e.target.value); }} placeholder="Escribe tu aportación..." rows={3} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
            <button type="submit" className="w-full md:w-auto rounded-xl bg-sky-500 px-8 py-2.5 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5">Enviar respuesta</button>
          </form>
        </div>
      )}
    </div>
  );
}
