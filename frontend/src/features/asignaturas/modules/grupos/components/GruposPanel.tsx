import { useEffect, useState, type FormEvent } from 'react';
import { gruposApi } from '../../../../../api/endpoints';
import type { Grupo } from '../../../../../types';

interface Props {
  asignaturaId: number;
  canManageContent?: boolean;
  isEstudiante?: boolean;
  meId?: number | null;
  grupos?: Grupo[];
  setGrupos?: (grupos: Grupo[]) => void;
}

export default function GruposPanel({ asignaturaId, canManageContent = false, isEstudiante = false, meId = null, grupos = [], setGrupos }: Props) {
  const [showGrupoForm, setShowGrupoForm] = useState(false);
  const [grupoForm, setGrupoForm] = useState({ nombre: '', tipo: 'TEORIA', inscribible: true });

  function loadGrupos() {
    if (!setGrupos) return;
    gruposApi.getByAsignatura(asignaturaId).then(function (r) { setGrupos(r.data); });
  }

  function handleCreateGrupo(e: FormEvent) {
    e.preventDefault();
    gruposApi.create(Object.assign({}, grupoForm, { asignaturaId }))
      .then(function () { setShowGrupoForm(false); setGrupoForm({ nombre: '', tipo: 'TEORIA', inscribible: true }); loadGrupos(); });
  }

  return (
    <div className="animate-in fade-in duration-300">
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-xl font-bold text-navy-900 dark:text-white">Grupos de trabajo</h3>
        {canManageContent && (
          <button
            onClick={function () { setShowGrupoForm(!showGrupoForm); }}
            className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5"
          >
            {showGrupoForm ? 'Cancelar' : '+ Nuevo grupo'}
          </button>
        )}
      </div>
      {showGrupoForm && (
        <form onSubmit={handleCreateGrupo} className="mb-8 space-y-4 rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-lg border border-gray-100 dark:border-navy-900 transition-colors animate-in fade-in slide-in-from-top-4">
          <input type="text" value={grupoForm.nombre} onChange={function (e) { setGrupoForm(Object.assign({}, grupoForm, { nombre: e.target.value })); }} placeholder="Nombre del equipo o grupo..." required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1.5">Tipo de Grupo</label>
              <select value={grupoForm.tipo} onChange={function (e) { setGrupoForm(Object.assign({}, grupoForm, { tipo: e.target.value })); }} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all">
                <option value="TEORIA">Sesión de Teoría</option>
                <option value="PRACTICA">Sesión de Prácticas</option>
              </select>
            </div>
            <div className="flex items-center gap-3 pt-6 px-1">
              <input
                type="checkbox"
                id="inscribible-check"
                checked={grupoForm.inscribible}
                onChange={function (e) { setGrupoForm(Object.assign({}, grupoForm, { inscribible: e.target.checked })); }}
                className="rounded border-gray-300 text-sky-500 focus:ring-sky-500"
              />
              <label htmlFor="inscribible-check" className="text-sm font-bold text-navy-900 dark:text-gray-300">Permitir autoinscripción</label>
            </div>
          </div>
          <button type="submit" className="w-full md:w-auto rounded-xl bg-sky-500 px-8 py-2.5 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5">Crear grupo</button>
        </form>
      )}
      {grupos.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
          <div className="text-4xl mb-4 opacity-30">👥</div>
          <p className="text-gray-500 dark:text-gray-400 font-medium">No se han creado grupos para esta asignatura</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {grupos.map(function (g) {
            var isMember = meId !== null && g.miembroIds && g.miembroIds.indexOf(meId) !== -1;
            return (
              <div key={g.id} className={'relative rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-sm border border-gray-100 dark:border-navy-900 transition-all hover:shadow-md ' + (isMember ? 'ring-2 ring-sky-500/20 border-sky-100 dark:border-navy-800' : '')}>
                <div className="flex items-start justify-between mb-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <h4 className="font-bold text-navy-900 dark:text-white truncate" title={g.nombre}>{g.nombre}</h4>
                      <span className={'rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ' + (g.tipo === 'TEORIA' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400')}>{g.tipo === 'TEORIA' ? 'Teoría' : 'Práctica'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={'w-2 h-2 rounded-full ' + (g.inscribible ? 'bg-green-500' : 'bg-gray-300 dark:bg-navy-800')}></span>
                      <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">{g.inscribible ? 'Inscripción abierta' : 'Inscripción cerrada'}</p>
                    </div>
                  </div>
                  <div className="flex-shrink-0 flex items-center gap-1 bg-navy-50 dark:bg-navy-900 px-2.5 py-1.5 rounded-lg border border-navy-100 dark:border-navy-800">
                    <span className="text-xs font-bold text-navy-900 dark:text-white">{g.miembroIds ? g.miembroIds.length : 0}</span>
                    <svg className="w-3.5 h-3.5 text-sky-500" fill="currentColor" viewBox="0 0 20 20"><path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a7 7 0 00-7 7v1h11v-1a7 7 0 00-7-7z" /></svg>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between gap-2 border-t border-gray-50 dark:border-navy-900/50 pt-4">
                  <div className="flex items-center gap-2">
                    {isMember && <span className="text-[10px] font-bold text-sky-600 dark:text-sky-400 uppercase tracking-widest flex items-center gap-1"><svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg> Mi equipo</span>}
                    {isEstudiante && g.inscribible && !isMember && (
                      <button onClick={function () { gruposApi.selfEnrol(g.id).then(loadGrupos).catch(function (err) { alert(err.response?.data?.message || 'Error al inscribirse'); }); }} className="rounded-xl bg-sky-500 px-4 py-1.5 text-[11px] font-bold text-white hover:bg-sky-600 transition-all">Unirme</button>
                    )}
                    {isEstudiante && isMember && (
                      <button onClick={function () { if(confirm('¿Abandonar este grupo?')) gruposApi.selfUnenrol(g.id).then(loadGrupos); }} className="text-[11px] font-bold text-red-500 hover:text-red-600 transition-colors">Abandonar</button>
                    )}
                  </div>
                  {canManageContent && (
                    <div className="flex gap-2">
                      <button onClick={function () { gruposApi.toggleInscribible(g.id).then(loadGrupos); }} className="p-1.5 rounded-lg text-gray-400 hover:text-sky-500 hover:bg-sky-50 dark:hover:bg-sky-900/10 transition-all border border-transparent hover:border-sky-100" title="Alternar inscripción">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>
                      </button>
                      <button onClick={function () { if(confirm('¿Eliminar este grupo?')) gruposApi.delete(g.id).then(loadGrupos); }} className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-all border border-transparent hover:border-red-100" title="Eliminar grupo">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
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
