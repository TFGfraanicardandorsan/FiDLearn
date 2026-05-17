import React, { useState } from 'react';
import { useTareas } from '../hooks/useTareas';
import type { Tarea } from '../types';
import type { Entrega } from '../../entregas/types';
import { entregasApi, archivosApi } from '../../entregas/api/entregas';

type TareasPanelMode = 'tareas' | 'evaluaciones' | 'simulacros';

export default function TareasPanel({ asignaturaId, canManageContent, mode = 'tareas' }: { asignaturaId: number; canManageContent: boolean; mode?: TareasPanelMode }) {
  const { tareas, loading, selected, setSelected, load, crear } = useTareas(asignaturaId);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Partial<Tarea>>({ titulo: '', descripcion: '', fechaEntrega: '', puntuacionMaxima: 10, tipoTarea: 'TAREA' });
  const [entregas, setEntregas] = useState<Entrega[]>([]);
  const [showEntregaForm, setShowEntregaForm] = useState(false);
  const [entregaForm, setEntregaForm] = useState({ contenido: '', urlAdjunto: '' });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  function refreshEntregas(tareaId: number) {
    entregasApi.getByTarea(tareaId).then(function (r) { setEntregas(r.data); }).catch(function () { setEntregas([]); });
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    crear(Object.assign({}, form, { asignaturaId })).then(function () { setShowForm(false); setForm({ titulo: '', descripcion: '', fechaEntrega: '', puntuacionMaxima: 10, tipoTarea: 'TAREA' }); });
  }

  function selectTarea(t: Tarea) {
    setSelected(t);
    setShowEntregaForm(false);
    setEntregaForm({ contenido: '', urlAdjunto: '' });
    setSelectedFile(null);
    refreshEntregas(t.id);
  }

  function handleSubmitEntrega(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;

    const promise = selectedFile
      ? archivosApi.upload(selectedFile).then(function (res) { return res.data.url; })
      : Promise.resolve(entregaForm.urlAdjunto);

    promise.then(async function (finalUrl) {
      return entregasApi.submit(Object.assign({}, entregaForm, { tareaId: selected.id, urlAdjunto: finalUrl }))
        .then(function () {
          setShowEntregaForm(false);
          setEntregaForm({ contenido: '', urlAdjunto: '' });
          setSelectedFile(null);
          refreshEntregas(selected.id);
        });
    }).catch(function () {
      alert('Error al subir el archivo o enviar la entrega');
    });
  }

  function handleCalificar(entregaId: number) {
    if (!selected) return;
    const cal = prompt('Calificacion (0-10):');
    if (!cal) return;
    const comentario = prompt('Comentario (opcional):') || '';
    entregasApi.calificar(entregaId, Number(cal), comentario)
      .then(function () { refreshEntregas(selected.id); });
  }

  function getTypeLabel(tipoTarea: string) {
    if (tipoTarea === 'EVALUACION') return { label: 'Evaluación', tone: 'bg-emerald-100 text-emerald-800' };
    if (tipoTarea === 'SIMULACRO') return { label: 'Simulacro', tone: 'bg-purple-100 text-purple-800' };
    return { label: 'Tarea', tone: 'bg-sky-100 text-sky-800' };
  }

  function getModeTitle() {
    if (mode === 'evaluaciones') return 'Pruebas de evaluacion';
    if (mode === 'simulacros') return 'Simulacros de examen';
    return 'Tareas y proyectos';
  }

  function getVisibleTareas() {
    if (mode === 'evaluaciones') return tareas.filter(function (t) { return t.tipoTarea === 'EVALUACION'; });
    if (mode === 'simulacros') return tareas.filter(function (t) { return t.tipoTarea === 'SIMULACRO'; });
    return tareas;
  }

  const visibleTareas = getVisibleTareas();
  const allowCreation = mode === 'tareas' && canManageContent;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-navy-900 dark:text-white">{getModeTitle()}</h3>
          {mode !== 'tareas' && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium">Bloque de lectura y entrega desde el módulo de tareas</p>
          )}
        </div>
        {allowCreation && (
          <button onClick={function () { setShowForm(!showForm); }} className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-bold text-white">{showForm ? 'Cancelar' : '+ Nueva tarea'}</button>
        )}
      </div>

      {allowCreation && showForm && (
        <form onSubmit={handleCreate} className="mb-8 space-y-4 rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-lg border border-gray-100 dark:border-navy-900">
          <input type="text" value={form.titulo || ''} onChange={function (e) { setForm(Object.assign({}, form, { titulo: e.target.value })); }} placeholder="Título de la tarea..." required className="w-full" />
          <textarea value={form.descripcion || ''} onChange={function (e) { setForm(Object.assign({}, form, { descripcion: e.target.value })); }} placeholder="Descripción..." rows={3} className="w-full" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input type="datetime-local" value={form.fechaEntrega || ''} onChange={function (e) { setForm(Object.assign({}, form, { fechaEntrega: e.target.value })); }} required className="w-full" />
            <input type="number" value={form.puntuacionMaxima || 10} onChange={function (e) { setForm(Object.assign({}, form, { puntuacionMaxima: Number(e.target.value) })); }} className="w-full" />
            <select value={form.tipoTarea || 'TAREA'} onChange={function (e) { setForm(Object.assign({}, form, { tipoTarea: e.target.value })); }} className="w-full">
              <option value="TAREA">Tarea</option>
              <option value="EVALUACION">Evaluacion</option>
              <option value="SIMULACRO">Simulacro</option>
            </select>
          </div>
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-white">Crear tarea</button>
        </form>
      )}

      {loading ? <div>Cargando tareas...</div> : (
        <div className="grid gap-4">
          {visibleTareas.map(function (t) {
            return (
              <div key={t.id} className="group flex flex-col rounded-2xl bg-white dark:bg-navy-950 p-5 shadow-sm border border-gray-100 dark:border-navy-900 cursor-pointer hover:shadow-md transition" onClick={function () { selectTarea(t); }}>
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <h4 className="text-lg font-bold text-navy-900 dark:text-white">{t.titulo}</h4>
                    <p className="text-sm text-gray-500">Entrega: {new Date(t.fechaEntrega).toLocaleString('es-ES')}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-sky-500">{t.puntuacionMaxima} pts</p>
                  </div>
                </div>
                <div className="mt-3">
                  <span className={'inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest ' + getTypeLabel(t.tipoTarea).tone}>
                    {getTypeLabel(t.tipoTarea).label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selected && (
        <div className="mt-6 animate-in fade-in slide-in-from-left-4 duration-300">
          <button onClick={function () { setSelected(null); setEntregas([]); setShowEntregaForm(false); }} className="mb-6 flex items-center gap-2 text-xs font-bold text-sky-500 hover:text-sky-600 transition-colors bg-sky-50 dark:bg-sky-900/20 px-4 py-2 rounded-xl border border-sky-100 dark:border-sky-900/50">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Volver a la lista
          </button>

          <div className="mb-8 rounded-2xl bg-white dark:bg-navy-950 p-8 shadow-lg border border-gray-100 dark:border-navy-900 transition-colors">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-gray-100 dark:border-navy-900">
              <div>
                <span className={'inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest ' + getTypeLabel(selected.tipoTarea).tone}>{getTypeLabel(selected.tipoTarea).label}</span>
                <h3 className="mt-3 text-2xl font-bold text-navy-900 dark:text-white">{selected.titulo}</h3>
                <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mt-1">ID Tarea: #{selected.id}</p>
              </div>
              <div className="flex gap-4">
                <div className="text-right">
                  <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1">Puntaje Máximo</p>
                  <p className="text-xl font-bold text-sky-500">{selected.puntuacionMaxima} pts</p>
                </div>
                <div className="text-right border-l border-gray-100 dark:border-navy-900 pl-4">
                  <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">Fecha Límite</p>
                  <p className="text-sm font-bold text-navy-900 dark:text-white">{new Date(selected.fechaEntrega).toLocaleString('es-ES')}</p>
                </div>
              </div>
            </div>
            <p className="text-sm text-navy-900 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{selected.descripcion}</p>
          </div>

          <div className="mb-4 flex items-center justify-between">
            <h4 className="font-semibold text-gray-900">Entregas ({entregas.length})</h4>
            {true && (
              <button onClick={function () { setShowEntregaForm(!showEntregaForm); }} className={'rounded-lg px-3 py-1.5 text-sm font-medium text-white transition ' + (selected.tipoTarea === 'SIMULACRO' ? 'bg-purple-600 hover:bg-purple-700' : 'bg-indigo-600 hover:bg-indigo-700')}>
                {showEntregaForm ? 'Cancelar' : selected.tipoTarea === 'SIMULACRO' ? 'Enviar intento' : 'Enviar entrega'}
              </button>
            )}
          </div>

          {showEntregaForm && (
            <form onSubmit={handleSubmitEntrega} className="mb-4 space-y-3 rounded-xl bg-white p-5 shadow-sm">
              <textarea value={entregaForm.contenido} onChange={function (e) { setEntregaForm(Object.assign({}, entregaForm, { contenido: e.target.value })); }} placeholder="Tu respuesta..." rows={4} required className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
              <div className="space-y-1">
                <label className="block text-xs font-medium text-gray-500">Archivo adjunto</label>
                <input
                  type="file"
                  onChange={function (e) { if (e.target.files) setSelectedFile(e.target.files[0]); }}
                  className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                />
              </div>
              <div className="text-xs text-gray-400 text-center">O bien, indica una URL:</div>
              <input type="text" value={entregaForm.urlAdjunto} onChange={function (e) { setEntregaForm(Object.assign({}, entregaForm, { urlAdjunto: e.target.value })); }} placeholder="URL adjunto (opcional)" className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
              <button type="submit" className={'rounded-lg px-4 py-2 text-sm font-medium text-white transition ' + (selected.tipoTarea === 'SIMULACRO' ? 'bg-purple-600 hover:bg-purple-700' : 'bg-indigo-600 hover:bg-indigo-700')}>Enviar</button>
            </form>
          )}

          {entregas.length === 0 ? (
            <p className="rounded-xl bg-white p-6 text-center text-gray-500 shadow-sm">No hay entregas aun</p>
          ) : (
            <div className="space-y-3">
              {entregas.map(function (en) {
                return (
                  <div key={en.id} className="rounded-xl bg-white p-4 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{en.estudianteNombre}</p>
                        <p className="text-xs text-gray-400">{new Date(en.fechaEntrega).toLocaleString('es-ES')}</p>
                      </div>
                      {en.calificacion !== null ? (
                        <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-sm font-semibold text-green-800">{en.calificacion}/{selected.puntuacionMaxima}</span>
                      ) : canManageContent ? (
                        <button onClick={function () { handleCalificar(en.id); }} className="rounded bg-amber-50 px-2 py-1 text-xs text-amber-700 hover:bg-amber-100">Calificar</button>
                      ) : (
                        <span className="text-xs text-gray-400">Pendiente</span>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-gray-600 whitespace-pre-wrap">{en.contenido}</p>
                    {en.urlAdjunto && <a href={en.urlAdjunto} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm text-indigo-600">[Adjunto]</a>}
                    {en.comentarioProfesor && <p className="mt-2 rounded bg-blue-50 p-2 text-sm text-blue-700">{en.comentarioProfesor}</p>}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
