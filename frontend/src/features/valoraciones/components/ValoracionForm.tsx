import type { FormEvent }  from 'react';
import type { Asignatura } from '../../asignaturas/types';
import type { ValoracionFormState } from '../hooks/useValoraciones';

type Props = {
  form: ValoracionFormState;
  setForm: (s: ValoracionFormState) => void;
  asignaturas: Asignatura[];
  profesores: Array<{ id: number; nombre: string }>;
  saving: boolean;
  formError: string;
  onSubmit: (e?: FormEvent) => void;
  onCancel: () => void;
};

export default function ValoracionForm({ form, setForm, asignaturas, profesores, saving, formError, onSubmit, onCancel }: Props) {
  return (
    <form onSubmit={onSubmit} className="mb-6 space-y-4 rounded-xl bg-white dark:bg-navy-950 p-6 shadow-sm border border-sky-100 dark:border-navy-900 transition-colors">
      <div className="flex items-center gap-2 rounded-lg bg-sky-50 dark:bg-sky-900/20 p-3 text-sm text-sky-700 dark:text-sky-400 border border-sky-100 dark:border-sky-900/50">
        <span className="text-lg">🔒</span>
        <span>Tu valoración es completamente <strong>anónima</strong>. Solo los estudiantes matriculados en la asignatura pueden valorar.</span>
      </div>

      {formError && (
        <div className="rounded-lg bg-red-50 dark:bg-red-900/30 p-3 text-sm text-red-700 dark:text-red-400 border border-red-200 dark:border-red-900/50">
          <strong>Error:</strong> {formError}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Asignatura</label>
          <select value={form.asignaturaId} onChange={(e) => setForm({ ...form, asignaturaId: Number(e.target.value), profesorId: 0 })} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors">
            <option value={0} disabled>Seleccionar asignatura...</option>
            {asignaturas.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Profesor</label>
          <select value={form.profesorId} onChange={(e) => setForm({ ...form, profesorId: Number(e.target.value) })} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors disabled:opacity-50" disabled={profesores.length === 0}>
            <option value={0} disabled>{profesores.length === 0 ? 'Selecciona asignatura primero' : 'Seleccionar profesor...'}</option>
            {profesores.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Puntuación: <span className="text-amber-500 font-bold">{Array.from({length: form.puntuacion}).map(()=>'★').join('')}</span> ({form.puntuacion}/5)</label>
        <input type="range" min={1} max={5} value={form.puntuacion} onChange={(e) => setForm({ ...form, puntuacion: Number(e.target.value) })} className="w-full accent-sky-500" />
        <div className="flex justify-between text-[10px] text-gray-400 uppercase font-bold tracking-wider">
          <span>Muy mejorable</span><span>Excelente</span>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Comentario</label>
        <textarea value={form.comentario} onChange={(e) => setForm({ ...form, comentario: e.target.value })} rows={3} placeholder="Describe tu experiencia con este profesor de forma constructiva..." className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors" />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Puntos de mejora</label>
        <textarea value={form.puntosMejora} onChange={(e) => setForm({ ...form, puntosMejora: e.target.value })} rows={3} placeholder="Sugiere aspectos concretos que el profesor podría mejorar (material, metodología, comunicación...)" className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors" />
      </div>

      <div className="flex items-center gap-2 rounded-lg bg-amber-50 dark:bg-amber-900/20 p-3 text-xs text-amber-700 dark:text-amber-400 border border-amber-100 dark:border-amber-900/50">
        <span className="text-base">⚠️</span>
        <span>Los comentarios son moderados por un sistema de IA. No se permiten insultos, lenguaje ofensivo ni ataques personales. Las valoraciones deben ser constructivas.</span>
      </div>

      <div className="flex gap-2">
        <button type="submit" disabled={saving} className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-bold text-white hover:bg-sky-600 disabled:opacity-50 transition shadow-sm">
          {saving ? 'Enviando...' : 'Enviar valoración anónima'}
        </button>
        <button type="button" onClick={onCancel} className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium">Cancelar</button>
      </div>
    </form>
  );
}
