import type { Asignatura } from '../types';
import type { Grado } from '../../grados/types';

type Props = {
  form: Partial<Asignatura>;
  update: (field: keyof Asignatura, value: any) => void;
  gradosList: Grado[];
};

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-navy-900 shadow-sm transition placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 dark:border-navy-800 dark:bg-navy-900 dark:text-white';

function Field({ label, htmlFor, hint, children, className = '' }: { label: string; htmlFor: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-navy-900 dark:text-slate-200">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
    </div>
  );
}

/** Campos editables de una asignatura, compartidos por alta y edición. */
export default function AsignaturaFields({ form, update, gradosList }: Props) {
  return (
    <div className="grid gap-5 sm:grid-cols-6">
      <Field label="Nombre" htmlFor="asig-nombre" className="sm:col-span-4">
        <input id="asig-nombre" type="text" required maxLength={255} value={form.nombre || ''} onChange={(e) => update('nombre', e.target.value)} placeholder="Ej: Fundamentos de Programación" className={inputClass} />
      </Field>
      <Field label="Siglas" htmlFor="asig-siglas" className="sm:col-span-2">
        <input id="asig-siglas" type="text" required maxLength={20} value={form.siglas || ''} onChange={(e) => update('siglas', e.target.value.toUpperCase())} placeholder="Ej: FP" className={`${inputClass} uppercase tracking-wider`} />
      </Field>
      <Field label="Descripción" htmlFor="asig-desc" hint="Lo que verá el alumnado al entrar. Máx. 1000 caracteres." className="sm:col-span-6">
        <textarea id="asig-desc" rows={3} maxLength={1000} value={form.descripcion || ''} onChange={(e) => update('descripcion', e.target.value)} placeholder="¿De qué trata la asignatura y qué se aprende?" className={inputClass} />
      </Field>
      <Field label="Grado" htmlFor="asig-grado" className="sm:col-span-3">
        <select id="asig-grado" required value={form.gradoId || ''} onChange={(e) => update('gradoId', Number(e.target.value))} className={inputClass}>
          <option value="" disabled>Selecciona un grado</option>
          {gradosList.map((g) => <option key={g.id} value={g.id}>{g.nombre} ({g.cursoAcademico})</option>)}
        </select>
      </Field>
      <Field label="Aula" htmlFor="asig-aula" className="sm:col-span-3">
        <input id="asig-aula" type="text" maxLength={255} value={form.aula || ''} onChange={(e) => update('aula', e.target.value)} placeholder="Ej: Aula 1.1, Laboratorio 2" className={inputClass} />
      </Field>
      <Field label="Web de la asignatura" htmlFor="asig-url" hint="Opcional. Enlace a la guía docente o página oficial." className="sm:col-span-6">
        <input id="asig-url" type="url" maxLength={2048} value={form.url || ''} onChange={(e) => update('url', e.target.value)} placeholder="https://" className={inputClass} />
      </Field>
    </div>
  );
}
