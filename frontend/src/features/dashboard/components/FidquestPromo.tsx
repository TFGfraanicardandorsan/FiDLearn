import { Link } from 'react-router-dom';

export function FidquestPromo() {
  return (
    <div className="rounded-2xl border border-sky-200 bg-sky-50 p-5 text-navy-900 dark:border-sky-900/40 dark:bg-sky-950/30 dark:text-white">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-600 dark:text-sky-400">Practica a tu ritmo</p><h3 className="mt-2 text-xl font-bold">Convierte tus apuntes en un reto</h3><p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">Sube un PDF y FiDQuest preparará preguntas para ayudarte a repasar de una forma diferente.
          </p>
        </div>
        <Link
          to="/fidquest"
          className="inline-flex items-center justify-center rounded-xl bg-navy-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-navy-800 dark:bg-sky-500 dark:hover:bg-sky-600"
        >
          Practicar con FiDQuest
        </Link>
      </div>
    </div>
  );
}
