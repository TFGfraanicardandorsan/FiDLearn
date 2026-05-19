import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { carpetasApi } from '../api/carpetas';
import { materialesApi } from '../../../../materiales/api/materiales';
import type { Carpeta } from '../types';
import type { Material } from '../../../../materiales/types';
import { getMaterialIcon } from '../utils/getMaterialIcon';

export default function CarpetasPanel({ asignaturaId, canManageContent }: { asignaturaId: number; canManageContent: boolean }) {

  const materialesState = useState<Material[]>([]);
  const materiales = materialesState[0];
  const setMateriales = materialesState[1];
  const showMaterialFormState = useState(false);
  const showMaterialForm = showMaterialFormState[0];
  const setShowMaterialForm = showMaterialFormState[1];
  const materialFormState = useState({ titulo: '', descripcion: '', urlRecurso: '', tipo: 'DOCUMENTO' });
  const materialForm = materialFormState[0];
  const setMaterialForm = materialFormState[1];

  const carpetasState = useState<Carpeta[]>([]);
  const carpetas = carpetasState[0];
  const setCarpetas = carpetasState[1];
  const showCarpetaFormState = useState(false);
  const showCarpetaForm = showCarpetaFormState[0];
  const setShowCarpetaForm = showCarpetaFormState[1];
  const carpetaFormState = useState({ nombre: '' });
  const carpetaForm = carpetaFormState[0];
  const setCarpetaForm = carpetaFormState[1];
  const loadingState = useState(true);
  const loading = loadingState[0];
  const setLoading = loadingState[1];

  function loadMateriales() {
    materialesApi.getByAsignatura(asignaturaId).then(function (r) { setMateriales(r.data); }).catch(function () { setMateriales([]); });
  }

  function loadCarpetas() {
    carpetasApi.getByAsignatura(asignaturaId).then(function (r) { setCarpetas(r.data); }).catch(function () { setCarpetas([]); });
  }

  useEffect(function () {
    setLoading(true);
    Promise.all([loadMateriales(), loadCarpetas()]).finally(function () {
      setLoading(false);
    });
  }, [asignaturaId]);

  function handleCreateMaterial(e: FormEvent) {
    e.preventDefault();
    materialesApi.create(Object.assign({}, materialForm, { asignaturaId }))
      .then(function () {
        setShowMaterialForm(false);
        setMaterialForm({ titulo: '', descripcion: '', urlRecurso: '', tipo: 'DOCUMENTO' });
        loadMateriales();
      });
  }

  function handleCreateCarpeta(e: FormEvent) {
    e.preventDefault();
    carpetasApi.create(Object.assign({}, carpetaForm, { asignaturaId }))
      .then(function () {
        setShowCarpetaForm(false);
        setCarpetaForm({ nombre: '' });
        loadCarpetas();
        loadMateriales();
      });
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-sky-500 border-t-transparent shadow-sm" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-xl font-bold text-navy-900 dark:text-white">Materiales del curso</h3>
        <div className="flex gap-2">
          {canManageContent && (
            <button
              onClick={function () { setShowCarpetaForm(!showCarpetaForm); }}
              className="rounded-xl bg-teal-500/10 border border-teal-500/20 px-4 py-2 text-sm font-bold text-teal-600 dark:text-teal-400 hover:bg-teal-500/20 transition-all"
            >
              {showCarpetaForm ? 'Cancelar' : '+ Carpeta'}
            </button>
          )}
          {canManageContent && (
            <button
              onClick={function () { setShowMaterialForm(!showMaterialForm); }}
              className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5"
            >
              {showMaterialForm ? 'Cancelar' : '+ Nuevo material'}
            </button>
          )}
        </div>
      </div>

      {showMaterialForm && (
        <form onSubmit={handleCreateMaterial} className="mb-8 space-y-4 rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-lg border border-gray-100 dark:border-navy-900 transition-colors animate-in fade-in slide-in-from-top-4">
          <input type="text" value={materialForm.titulo} onChange={function (e) { setMaterialForm(Object.assign({}, materialForm, { titulo: e.target.value })); }} placeholder="Título del material..." required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
          <textarea value={materialForm.descripcion} onChange={function (e) { setMaterialForm(Object.assign({}, materialForm, { descripcion: e.target.value })); }} placeholder="Descripción (opcional)..." rows={2} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input type="text" value={materialForm.urlRecurso} onChange={function (e) { setMaterialForm(Object.assign({}, materialForm, { urlRecurso: e.target.value })); }} placeholder="URL del archivo o recurso..." className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
            <select value={materialForm.tipo} onChange={function (e) { setMaterialForm(Object.assign({}, materialForm, { tipo: e.target.value })); }} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all">
              <option value="DOCUMENTO">DOCUMENTO (PDF, DOCX...)</option>
              <option value="VIDEO">VIDEO (YouTube, Vimeo...)</option>
              <option value="ENLACE">ENLACE WEB</option>
              <option value="PRESENTACION">PRESENTACIÓN</option>
              <option value="EJERCICIO">EJERCICIO / PRÁCTICA</option>
              <option value="OTRO">OTRO RECURSO</option>
            </select>
          </div>
          <button type="submit" className="w-full md:w-auto rounded-xl bg-sky-500 px-8 py-2.5 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5">Subir material</button>
        </form>
      )}

      {showCarpetaForm && (
        <form onSubmit={handleCreateCarpeta} className="mb-8 space-y-4 rounded-2xl bg-teal-50/50 dark:bg-teal-900/10 p-6 shadow-sm border border-teal-200 dark:border-teal-900/30 transition-colors animate-in fade-in slide-in-from-top-4">
          <h4 className="text-sm font-bold text-teal-700 dark:text-teal-400 uppercase tracking-widest">Nueva Carpeta</h4>
          <div className="flex flex-col md:flex-row gap-3">
            <input type="text" value={carpetaForm.nombre} onChange={function (e) { setCarpetaForm(Object.assign({}, carpetaForm, { nombre: e.target.value })); }} placeholder="Nombre de la carpeta..." required className="flex-1 rounded-lg border border-teal-200 dark:border-teal-900/50 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:ring-teal-500 focus:border-teal-500 transition-all" />
            <button type="submit" className="rounded-xl bg-teal-600 px-6 py-2 text-sm font-bold text-white shadow-lg shadow-teal-600/20 hover:bg-teal-700 transition-all">Crear carpeta</button>
          </div>
        </form>
      )}

      {carpetas.length > 0 && (
        <div className="mb-8">
          <h4 className="mb-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest px-1">Carpetas organizadoras</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {carpetas.map(function (c) {
              return (
                <div key={c.id} className="group relative flex flex-col items-center justify-center gap-2 rounded-2xl bg-white dark:bg-navy-950 p-4 text-center border border-gray-100 dark:border-navy-900 hover:border-teal-300 dark:hover:border-teal-900 transition-all hover:shadow-md">
                  <div className="text-3xl text-teal-500 dark:text-teal-400">📁</div>
                  <span className="text-xs font-bold text-navy-900 dark:text-gray-300 truncate w-full">{c.nombre}</span>
                  {canManageContent && (
                    <button
                      onClick={function () { if(confirm('¿Eliminar carpeta?')) carpetasApi.delete(c.id).then(function () { loadCarpetas(); }); }}
                      className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 p-1 rounded-md text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {materiales.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
          <div className="text-4xl mb-4 opacity-30">📚</div>
          <p className="text-gray-500 dark:text-gray-400 font-medium">Aún no se han compartido materiales en esta asignatura</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {materiales.map(function (m) {
            return (
              <div key={m.id} className="group flex flex-col rounded-2xl bg-white dark:bg-navy-950 p-5 shadow-sm border border-gray-100 dark:border-navy-900 transition-all hover:shadow-lg hover:-translate-y-1">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-sky-50 dark:bg-sky-900/20 flex items-center justify-center text-2xl shadow-inner group-hover:bg-sky-100 dark:group-hover:bg-sky-900/40 transition-colors">
                    {getMaterialIcon(m.tipo)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-navy-900 dark:text-white truncate" title={m.titulo}>{m.titulo}</h4>
                    <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mt-0.5">{m.tipo} · {m.autorNombre}</p>
                  </div>
                </div>
                {m.descripcion && <p className="mt-4 text-sm text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-2">{m.descripcion}</p>}
                <div className="mt-auto pt-5 flex items-center justify-between border-t border-gray-50 dark:border-navy-900/50">
                  {m.urlRecurso ? (
                    <a
                      href={m.urlRecurso}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-xs font-bold text-sky-500 hover:text-sky-600 transition-colors"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                      Abrir recurso
                    </a>
                  ) : (
                    <span className="text-xs text-gray-400">Sin archivo</span>
                  )}
                  {canManageContent && (
                    <button
                      onClick={function () { if(confirm('¿Eliminar este material?')) materialesApi.delete(m.id).then(loadMateriales); }}
                      className="p-1 px-2 rounded-md text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 text-xs font-bold transition-all"
                    >
                      Eliminar
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
