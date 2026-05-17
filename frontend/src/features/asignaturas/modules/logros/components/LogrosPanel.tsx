import { useEffect, useState, type FormEvent } from 'react';
import { logrosApi } from '../../../../logros/api/logros';
import type { Logro } from '../../../../logros/types';

type Props = {
  asignaturaId: number;
  isAdmin: boolean;
};

export default function LogrosPanel({ asignaturaId, isAdmin }: Props) {
  const logrosState = useState<Logro[]>([]);
  const logros = logrosState[0];
  const setLogros = logrosState[1];

  const showLogroFormState = useState(false);
  const showLogroForm = showLogroFormState[0];
  const setShowLogroForm = showLogroFormState[1];

  const logroFormState = useState({ codigo: '', nombre: '', descripcion: '', icono: '🏆', categoria: 'ACADEMICO', valorObjetivo: 1 });
  const logroForm = logroFormState[0];
  const setLogroForm = logroFormState[1];

  useEffect(function () {
    if (!asignaturaId) return;
    loadLogros();
  }, [asignaturaId]);

  function loadLogros() {
    logrosApi.getByAsignatura(asignaturaId).then(function (r: any) { setLogros(r.data); }).catch(function () { });
  }

  function handleCreateLogro(e: FormEvent) {
    e.preventDefault();
    logrosApi.crear(Object.assign({}, logroForm, { asignaturaId: asignaturaId })).then(function () {
      setShowLogroForm(false);
      setLogroForm({ codigo: '', nombre: '', descripcion: '', icono: '🏆', categoria: 'ACADEMICO', valorObjetivo: 1 });
      loadLogros();
    });
  }

  if (!asignaturaId) return null;

  return (
    <div className="animate-in fade-in duration-300">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-navy-900 dark:text-white">Sistema de Logros</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium">Recompensas y hitos alcanzados en esta asignatura</p>
        </div>
        {isAdmin && (
          <button
            onClick={function () { setShowLogroForm(!showLogroForm); }}
            className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5"
          >
            {showLogroForm ? 'Cancelar' : '+ Nuevo logro'}
          </button>
        )}
      </div>

      {showLogroForm && isAdmin && (
        <form onSubmit={handleCreateLogro} className="mb-8 space-y-6 rounded-2xl bg-white dark:bg-navy-950 p-8 shadow-xl border border-gray-100 dark:border-navy-900 transition-all animate-in slide-in-from-top-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Código Único</label>
                <input type="text" value={logroForm.codigo} onChange={function (e) { setLogroForm(Object.assign({}, logroForm, { codigo: e.target.value })); }} required placeholder="LOGRO_001" className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Emoji/Icono</label>
                <input type="text" value={logroForm.icono} onChange={function (e) { setLogroForm(Object.assign({}, logroForm, { icono: e.target.value })); }} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Nombre del Logro</label>
              <input type="text" value={logroForm.nombre} onChange={function (e) { setLogroForm(Object.assign({}, logroForm, { nombre: e.target.value })); }} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Descripción Detallada</label>
            <textarea value={logroForm.descripcion} onChange={function (e) { setLogroForm(Object.assign({}, logroForm, { descripcion: e.target.value })); }} rows={2} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Categoría</label>
              <select value={logroForm.categoria} onChange={function (e) { setLogroForm(Object.assign({}, logroForm, { categoria: e.target.value })); }} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-sm text-navy-900 dark:text-white focus:border-sky-500 transition-all">
                <option value="ACADEMICO">Académico</option>
                <option value="SOCIAL">Social</option>
                <option value="ASISTENCIA">Asistencia</option>
                <option value="ESPECIAL">Especial</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Valor Objetivo</label>
              <input type="number" value={logroForm.valorObjetivo} onChange={function (e) { setLogroForm(Object.assign({}, logroForm, { valorObjetivo: Number(e.target.value) })); }} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
            </div>
          </div>
          <div className="flex justify-end">
            <button type="submit" className="rounded-xl bg-sky-500 px-8 py-3 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5">Crear Logro</button>
          </div>
        </form>
      )}

      {logros.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
          <div className="text-4xl mb-4 opacity-30">✨</div>
          <p className="text-gray-500 dark:text-gray-400 font-medium">Todavía no hay hazañas registradas en esta asignatura</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {logros.map(function (l) {
            return (
              <div key={l.id} className={'group relative overflow-hidden rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-lg border transition-all transform hover:-translate-y-1 ' + (l.obtenido ? 'border-amber-200 dark:border-amber-900/50 bg-amber-50/10' : 'border-gray-100 dark:border-navy-900 opacity-60 grayscale')}>
                <div className="flex items-center gap-4 mb-4">
                  <div className={'flex h-14 w-14 items-center justify-center rounded-2xl text-4xl shadow-inner ' + (l.obtenido ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/20' : 'bg-gray-100 text-gray-400 dark:bg-navy-900')}>
                    {l.icono}
                  </div>
                  <div>
                    <h4 className="font-black text-navy-900 dark:text-white uppercase tracking-tight">{l.nombre}</h4>
                    <span className="text-[10px] font-black uppercase tracking-widest text-sky-500">{l.categoria}</span>
                  </div>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium leading-relaxed">{l.descripcion}</p>
                
                {l.obtenido ? (
                  <div className="mt-4 flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-green-100 dark:bg-green-900/20 rounded-full overflow-hidden">
                      <div className="h-full w-full bg-green-500" />
                    </div>
                    <span className="text-[9px] font-black text-green-600 dark:text-green-400 uppercase tracking-widest">Desbloqueado</span>
                  </div>
                ) : (
                  <div className="mt-4 flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-gray-100 dark:bg-navy-900 rounded-full overflow-hidden">
                      <div className="h-full w-1/3 bg-gray-300 dark:bg-navy-800" />
                    </div>
                    <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">En Progreso</span>
                  </div>
                )}
                
                {l.obtenido && <div className="absolute -top-2 -right-2 w-12 h-12 bg-amber-500 rotate-45 flex items-end justify-center pb-1 shadow-lg"><span className="text-white text-[10px] font-black -rotate-45 mb-1">★</span></div>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
