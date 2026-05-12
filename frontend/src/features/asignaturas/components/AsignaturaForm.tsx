import type { Asignatura } from '../types';
import type { Grado } from '../../grados/types';

type Props = {
  form: Partial<Asignatura>;
  update: (field: keyof Asignatura, value: any) => void;
  gradosList: Grado[];
  saving: boolean;
  error: string;
  handleSubmitAsignatura: (e: React.FormEvent) => void;
  navigate: (path: string) => void;
};
export default function AsignaturaForm({ form, update, gradosList, saving, error,
  handleSubmitAsignatura, navigate }: Props) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
        <h2 className="mb-6 text-2xl font-bold text-navy-900 dark:text-white">Nueva asignatura</h2>
        {error && <div className="mb-4 rounded-lg bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-700 dark:text-red-400 border border-red-100 dark:border-red-900/50">{error}</div>}
        <form onSubmit={handleSubmitAsignatura} className="space-y-4 rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-lg border border-gray-100 dark:border-navy-900 transition-colors">
          <div>
            <label className="mb-1 block text-sm font-bold text-navy-900 dark:text-gray-300">Nombre</label>
            <input type="text" value={form.nombre || ''} onChange={function (e) { update('nombre', e.target.value); }} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-navy-900 dark:text-gray-300">Siglas</label>
            <input type="text" value={form.siglas || ''} onChange={function (e) { update('siglas', e.target.value); }} required maxLength={20} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-navy-900 dark:text-gray-300">Descripcion</label>
            <textarea value={form.descripcion || ''} onChange={function (e) { update('descripcion', e.target.value); }} rows={3} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-navy-900 dark:text-gray-300">URL</label>
            <input type="url" value={form.url || ''} onChange={function (e) { update('url', e.target.value); }} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-navy-900 dark:text-gray-300">Aula</label>
            <input type="text" value={form.aula || ''} onChange={function (e) { update('aula', e.target.value); }} placeholder="Ej: Aula 1.1, Laboratorio 2, etc." className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-navy-900 dark:text-gray-300">Grado</label>
            <select
              value={form.gradoId || ''}
              onChange={function (e) { update('gradoId', Number(e.target.value)); }}
              required
              className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all"
            >
              <option value="" disabled>Selecciona un grado</option>
              {gradosList.map(function (g) {
                return <option key={g.id} value={g.id}>{g.nombre} ({g.cursoAcademico})</option>;
              })}
            </select>
          </div>
          <div className="flex gap-3 pt-6">
            <button type="submit" disabled={saving} className="rounded-xl bg-sky-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 disabled:opacity-50 transition-all transform hover:-translate-y-0.5">{saving ? 'Guardando...' : 'Crear curso'}</button>
            <button type="button" onClick={() => { navigate('/asignaturas'); }} className="rounded-xl bg-gray-100 dark:bg-navy-900 px-6 py-2.5 text-sm font-bold text-navy-900 dark:text-white hover:bg-gray-200 dark:hover:bg-navy-800 transition-all">Cancelar</button>
          </div>
        </form>
      </div>
  );
}