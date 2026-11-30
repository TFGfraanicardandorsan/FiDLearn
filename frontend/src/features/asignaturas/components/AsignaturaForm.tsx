import type { Asignatura } from '../types';
import type { Grado } from '../../grados/types';
import AsignaturaFields from './AsignaturaFields';
import { AppIcon } from '../../../shared/components/AppIcon';

type Props = {
  form: Partial<Asignatura>;
  update: (field: keyof Asignatura, value: any) => void;
  gradosList: Grado[];
  saving: boolean;
  error: string;
  handleSubmitAsignatura: (e: React.FormEvent) => void;
  navigate: (path: string) => void;
};

export default function AsignaturaForm({ form, update, gradosList, saving, error, handleSubmitAsignatura, navigate }: Props) {
  return (
    <div className="mx-auto max-w-3xl">
      <button type="button" onClick={() => navigate('/asignaturas')} className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-sky-600 dark:text-slate-400">
        <AppIcon name="arrow-left" className="h-4 w-4" /> Volver a asignaturas
      </button>
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-navy-900 dark:text-white">Nueva asignatura</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Después podrás asignar profesorado y matricular estudiantes desde su página.</p>
      </div>
      {error && <div role="alert" className="mb-4 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-400">{error}</div>}
      <form onSubmit={handleSubmitAsignatura} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-navy-900 dark:bg-navy-950 sm:p-8">
        <AsignaturaFields form={form} update={update} gradosList={gradosList} />
        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 dark:border-navy-900 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => navigate('/asignaturas')} className="rounded-xl px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-navy-900">Cancelar</button>
          <button type="submit" disabled={saving} className="rounded-xl bg-sky-500 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-600 disabled:opacity-50">{saving ? 'Creando…' : 'Crear asignatura'}</button>
        </div>
      </form>
    </div>
  );
}
