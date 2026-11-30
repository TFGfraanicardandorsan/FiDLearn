/**
 * Cada asignatura recibe un color estable (derivado de sus siglas) para que el
 * alumnado la reconozca de un vistazo en listados, cabeceras y calendario.
 */
const PALETTE = [
  { gradient: 'from-sky-600 to-indigo-700', soft: 'bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300', bar: 'bg-sky-500' },
  { gradient: 'from-emerald-500 to-teal-700', soft: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300', bar: 'bg-emerald-500' },
  { gradient: 'from-violet-500 to-purple-700', soft: 'bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300', bar: 'bg-violet-500' },
  { gradient: 'from-amber-500 to-orange-600', soft: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300', bar: 'bg-amber-500' },
  { gradient: 'from-rose-500 to-pink-700', soft: 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300', bar: 'bg-rose-500' },
  { gradient: 'from-cyan-500 to-blue-700', soft: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300', bar: 'bg-cyan-500' },
  { gradient: 'from-navy-700 to-navy-950', soft: 'bg-slate-100 text-slate-700 dark:bg-navy-900 dark:text-slate-300', bar: 'bg-navy-700' },
];

export type CourseVisual = (typeof PALETTE)[number];

export function courseVisual(key: string | number | undefined | null): CourseVisual {
  const str = String(key ?? '');
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  return PALETTE[hash % PALETTE.length];
}
