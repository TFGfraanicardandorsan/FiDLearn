import type { Asignatura } from '../../../types';
import type { Grado } from '../../../../grados/types';
import AsignaturaFields from '../../../components/AsignaturaFields';

type Props = {
  form: Partial<Asignatura>;
  update: (field: keyof Asignatura, value: any) => void;
  gradosList: Grado[];
  saving: boolean;
  handleSubmitAsignatura: (e: React.FormEvent) => void;
  onCancel?: () => void;
};

export default function InfoAdmin({ form, update, gradosList, saving, handleSubmitAsignatura, onCancel }: Props) {
  return (
    <form onSubmit={handleSubmitAsignatura} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-navy-900 dark:bg-navy-950 sm:p-8">
      <div className="mb-6">
        <h3 className="text-lg font-bold text-navy-900 dark:text-white">Editar asignatura</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">Los cambios se muestran al momento a todo el alumnado.</p>
      </div>
      <AsignaturaFields form={form} update={update} gradosList={gradosList} />
      <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 dark:border-navy-900 sm:flex-row sm:justify-end">
        {onCancel && <button type="button" onClick={onCancel} className="rounded-xl px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-navy-900">Cancelar</button>}
        <button type="submit" disabled={saving} className="rounded-xl bg-sky-500 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-600 disabled:opacity-50">{saving ? 'Guardando…' : 'Guardar cambios'}</button>
      </div>
    </form>
  );
}
