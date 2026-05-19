import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { tareasApi } from '../../tareas/api/tareas';
import { rubricasApi } from '../api/rubricas';
import type { CriterioRubrica, Rubrica } from '../types';
import type { Tarea } from '../../tareas/types';

const EMPTY_CRITERIO = {
  nombre: '',
  descripcion: '',
  puntuacionMaxima: 10,
  nivelExcelente: '',
  nivelBueno: '',
  nivelSuficiente: '',
  nivelInsuficiente: '',
};

export default function RubricasPanel({ asignaturaId, canManageContent }: { asignaturaId: number; canManageContent: boolean }) {
  const [rubricaTareas, setRubricaTareas] = useState<Tarea[]>([]);
  const [rubricasList, setRubricasList] = useState<Rubrica[]>([]);
  const [showRubricaForm, setShowRubricaForm] = useState(false);
  const [rubricaForm, setRubricaForm] = useState({ nombre: '', descripcion: '', tareaId: 0, criterios: [] as CriterioRubrica[] });
  const [loading, setLoading] = useState(false);

  function resetForm() {
    setRubricaForm({ nombre: '', descripcion: '', tareaId: 0, criterios: [] });
  }

  function loadRubricas() {
    setLoading(true);
    tareasApi.getByAsignatura(asignaturaId)
      .then(function (res) {
        setRubricaTareas(res.data);
        const rubricasPendientes = res.data.map(function (tarea) {
          return rubricasApi.getByTarea(tarea.id)
            .then(function (response) { return response.data; })
            .catch(function () { return null; });
        });
        return Promise.all(rubricasPendientes);
      })
      .then(function (rubricas) {
        setRubricasList(rubricas.filter(function (rubrica): rubrica is Rubrica { return !!rubrica; }));
      })
      .catch(function () {
        setRubricaTareas([]);
        setRubricasList([]);
      })
      .finally(function () {
        setLoading(false);
      });
  }

  useEffect(function () {
    loadRubricas();
  }, [asignaturaId]);

  function handleCreateRubrica(e: FormEvent) {
    e.preventDefault();
    rubricasApi.crear(Object.assign({}, rubricaForm, { criterios: rubricaForm.criterios.map(function (criterio, index) { return Object.assign({}, criterio, { orden: index + 1 }); }) }))
      .then(function () {
        setShowRubricaForm(false);
        resetForm();
        loadRubricas();
      });
  }

  function addCriterio() {
    setRubricaForm(Object.assign({}, rubricaForm, { criterios: rubricaForm.criterios.concat([Object.assign({}, EMPTY_CRITERIO)]) }));
  }

  function updateCriterio(index: number, field: string, value: any) {
    const newCriterios = rubricaForm.criterios.map(function (criterio, criterioIndex) {
      if (criterioIndex === index) return Object.assign({}, criterio, { [field]: value });
      return criterio;
    });
    setRubricaForm(Object.assign({}, rubricaForm, { criterios: newCriterios }));
  }

  function removeCriterio(index: number) {
    setRubricaForm(Object.assign({}, rubricaForm, { criterios: rubricaForm.criterios.filter(function (_, criterioIndex) { return criterioIndex !== index; }) }));
  }

  function renderRubricaCard(rubrica: Rubrica) {
    return (
      <div key={rubrica.id} className="rounded-2xl bg-white dark:bg-navy-950 p-8 shadow-lg border border-gray-100 dark:border-navy-900 transition-all">
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-sky-500 text-white text-[10px] font-bold uppercase py-0.5 px-2 rounded-lg">Rúbrica Oficial</span>
              <h4 className="text-lg font-bold text-navy-900 dark:text-white">{rubrica.nombre}</h4>
            </div>
            {rubrica.tareaTitulo && <p className="text-xs font-bold text-sky-600 dark:text-sky-400 uppercase tracking-widest">Vinculada a: {rubrica.tareaTitulo}</p>}
            {rubrica.descripcion && <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 font-medium max-w-2xl">{rubrica.descripcion}</p>}
          </div>
          {canManageContent && (
            <button onClick={function () { if (confirm('¿Eliminar rúbrica?')) rubricasApi.eliminar(rubrica.id).then(function () { loadRubricas(); }); }} className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-all">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </button>
          )}
        </div>

        <div className="overflow-x-auto rounded-xl border border-gray-100 dark:border-navy-900">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-navy-50/50 dark:bg-navy-900/50">
                <th className="p-4 text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-navy-900">Dimensión</th>
                <th className="p-4 text-center text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-navy-900">Pts</th>
                <th className="p-4 text-[10px] font-bold uppercase tracking-widest text-green-600 border-b border-gray-100 dark:border-navy-900">Excelente</th>
                <th className="p-4 text-[10px] font-bold uppercase tracking-widest text-sky-600 border-b border-gray-100 dark:border-navy-900">Bueno</th>
                <th className="p-4 text-[10px] font-bold uppercase tracking-widest text-amber-600 border-b border-gray-100 dark:border-navy-900">Regular</th>
                <th className="p-4 text-[10px] font-bold uppercase tracking-widest text-red-600 border-b border-gray-100 dark:border-navy-900">Insuficiente</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-navy-900">
              {rubrica.criterios && rubrica.criterios.map(function (criterio) {
                return (
                  <tr key={criterio.id} className="hover:bg-gray-50/50 dark:hover:bg-navy-900/20 transition-colors">
                    <td className="p-4 text-xs font-bold text-navy-900 dark:text-white">{criterio.nombre}</td>
                    <td className="p-4 text-center text-xs font-black text-sky-500">{criterio.puntuacionMaxima}</td>
                    <td className="p-4 text-[10px] font-medium text-gray-600 dark:text-gray-400 leading-tight min-w-[120px]">{criterio.nivelExcelente || '-'}</td>
                    <td className="p-4 text-[10px] font-medium text-gray-600 dark:text-gray-400 leading-tight min-w-[120px]">{criterio.nivelBueno || '-'}</td>
                    <td className="p-4 text-[10px] font-medium text-gray-600 dark:text-gray-400 leading-tight min-w-[120px]">{criterio.nivelSuficiente || '-'}</td>
                    <td className="p-4 text-[10px] font-medium text-gray-600 dark:text-gray-400 leading-tight min-w-[120px]">{criterio.nivelInsuficiente || '-'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-300">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-navy-900 dark:text-white">Rúbricas de Evaluación</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium">Criterios objetivos para una calificación transparente</p>
        </div>
        {canManageContent && (
          <button
            onClick={function () { setShowRubricaForm(!showRubricaForm); }}
            className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5"
          >
            {showRubricaForm ? 'Cancelar' : '+ Nueva rúbrica'}
          </button>
        )}
      </div>

      {showRubricaForm && canManageContent && (
        <form onSubmit={handleCreateRubrica} className="mb-8 space-y-6 rounded-2xl bg-white dark:bg-navy-950 p-8 shadow-xl border border-gray-100 dark:border-navy-900 transition-all animate-in slide-in-from-top-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Nombre de la Rúbrica</label>
                <input type="text" value={rubricaForm.nombre} onChange={function (e) { setRubricaForm(Object.assign({}, rubricaForm, { nombre: e.target.value })); }} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Tarea Vinculada</label>
                <select value={rubricaForm.tareaId} onChange={function (e) { setRubricaForm(Object.assign({}, rubricaForm, { tareaId: Number(e.target.value) })); }} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all">
                  <option value={0} disabled>Seleccionar tarea asociada...</option>
                  {rubricaTareas.map(function (tarea) { return <option key={tarea.id} value={tarea.id}>{tarea.titulo}</option>; })}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Instrucciones o Detalles</label>
              <textarea value={rubricaForm.descripcion} onChange={function (e) { setRubricaForm(Object.assign({}, rubricaForm, { descripcion: e.target.value })); }} rows={4} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
            </div>
          </div>

          <div className="pt-6 border-t border-gray-100 dark:border-navy-900">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-bold text-navy-900 dark:text-white uppercase tracking-widest">Dimensiones de Evaluación</h4>
              <button type="button" onClick={addCriterio} className="text-[10px] font-bold bg-navy-100 dark:bg-navy-900 text-sky-600 dark:text-sky-400 px-3 py-1.5 rounded-lg hover:bg-sky-500 hover:text-white transition-all">+ Añadir Dimensión</button>
            </div>

            <div className="grid gap-4">
              {rubricaForm.criterios.map(function (criterio, idx) {
                return (
                  <div key={idx} className="group relative rounded-2xl border border-gray-100 dark:border-navy-900 bg-gray-50/50 dark:bg-navy-900/30 p-6 transition-all hover:bg-white dark:hover:bg-navy-900 hover:shadow-md">
                    <button type="button" onClick={function () { removeCriterio(idx); }} className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                      <div className="md:col-span-3">
                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-tighter mb-1 block">Título del Criterio</label>
                        <input type="text" value={criterio.nombre} onChange={function (e) { updateCriterio(idx, 'nombre', e.target.value); }} placeholder="Ej: Calidad técnica, Ortografía..." className="w-full bg-transparent border-none p-0 text-sm font-bold text-navy-900 dark:text-white focus:ring-0 placeholder-gray-300" />
                      </div>
                      <div>
                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-tighter mb-1 block">Peso (Pts)</label>
                        <input type="number" value={criterio.puntuacionMaxima} onChange={function (e) { updateCriterio(idx, 'puntuacionMaxima', Number(e.target.value)); }} className="w-full bg-transparent border-none p-0 text-sm font-bold text-sky-500 focus:ring-0" />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                      <input type="text" value={criterio.nivelExcelente} onChange={function (e) { updateCriterio(idx, 'nivelExcelente', e.target.value); }} placeholder="Excelente..." className="rounded-lg border border-gray-200 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-xs focus:border-green-500" />
                      <input type="text" value={criterio.nivelBueno} onChange={function (e) { updateCriterio(idx, 'nivelBueno', e.target.value); }} placeholder="Bueno..." className="rounded-lg border border-gray-200 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-xs focus:border-sky-500" />
                      <input type="text" value={criterio.nivelSuficiente} onChange={function (e) { updateCriterio(idx, 'nivelSuficiente', e.target.value); }} placeholder="Suficiente..." className="rounded-lg border border-gray-200 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-xs focus:border-amber-500" />
                      <input type="text" value={criterio.nivelInsuficiente} onChange={function (e) { updateCriterio(idx, 'nivelInsuficiente', e.target.value); }} placeholder="Insuficiente..." className="rounded-lg border border-gray-200 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-xs focus:border-red-500" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button type="submit" className="rounded-xl bg-sky-500 px-8 py-3 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5">Finalizar y Crear Rúbrica</button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
          <div className="text-4xl mb-4 opacity-30">⏳</div>
          <p className="text-gray-500 dark:text-gray-400 font-medium">Cargando rúbricas...</p>
        </div>
      ) : rubricasList.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
          <div className="text-4xl mb-4 opacity-30">⚖️</div>
          <p className="text-gray-500 dark:text-gray-400 font-medium">No se han definido rúbricas para esta asignatura</p>
        </div>
      ) : (
        <div className="space-y-6">
          {rubricasList.map(renderRubricaCard)}
        </div>
      )}
    </div>
  );
}
