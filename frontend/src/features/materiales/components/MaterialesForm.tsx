import type { FormEvent } from 'react';
import type { Asignatura } from '../../asignaturas/types';
import type { MaterialFormValues } from '../types';

type MaterialesFormProps = {
  editId: number | null;
  error: string;
  form: MaterialFormValues;
  asignaturas: Asignatura[];
  tipos: readonly string[];
  onSubmit: (e: FormEvent) => void;
  onCancel: () => void;
  onFormChange: (patch: Partial<MaterialFormValues>) => void;
};

export default function MaterialesForm({
  editId,
  error,
  form,
  asignaturas,
  tipos,
  onSubmit,
  onCancel,
  onFormChange,
}: MaterialesFormProps) {
  return (
    <div className="mb-6 rounded-xl bg-white dark:bg-navy-950 p-6 shadow-sm border border-gray-200 dark:border-navy-900 transition-colors">
      <h3 className="mb-4 text-lg font-semibold text-navy-900 dark:text-white">
        {editId ? 'Editar Material' : 'Nuevo Material'}
      </h3>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 dark:bg-red-900/30 p-3 text-sm text-red-700 dark:text-red-400 border border-red-100 dark:border-red-900/50">{error}</div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Titulo</label>
          <input
            type="text"
            value={form.titulo}
            onChange={(e) => onFormChange({ titulo: e.target.value })}
            required
            className="w-full rounded-lg border border-gray-300 dark:border-navy-700 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Descripcion</label>
          <textarea
            value={form.descripcion}
            onChange={(e) => onFormChange({ descripcion: e.target.value })}
            rows={3}
            className="w-full rounded-lg border border-gray-300 dark:border-navy-700 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">URL del recurso</label>
          <input
            type="text"
            value={form.urlRecurso}
            onChange={(e) => onFormChange({ urlRecurso: e.target.value })}
            placeholder="https://..."
            className="w-full rounded-lg border border-gray-300 dark:border-navy-700 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Tipo</label>
            <select
              value={form.tipo}
              onChange={(e) => onFormChange({ tipo: e.target.value as MaterialFormValues['tipo'] })}
              className="w-full rounded-lg border border-gray-300 dark:border-navy-700 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors"
            >
              {tipos.map((t) => (
                <option key={t} value={t}>{t.charAt(0) + t.slice(1).toLowerCase()}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Asignatura (opcional)</label>
            <select
              value={form.asignaturaId}
              onChange={(e) => onFormChange({ asignaturaId: e.target.value })}
              className="w-full rounded-lg border border-gray-300 dark:border-navy-700 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors"
            >
              <option value="">Sin asignatura</option>
              {asignaturas.map((a) => (
                <option key={a.id} value={a.id}>{a.nombre}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-white hover:bg-sky-600 transition shadow-sm"
          >
            {editId ? 'Guardar Cambios' : 'Crear Material'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-gray-300 dark:border-navy-700 px-4 py-2 text-sm font-medium text-navy-900 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-navy-900 transition"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
