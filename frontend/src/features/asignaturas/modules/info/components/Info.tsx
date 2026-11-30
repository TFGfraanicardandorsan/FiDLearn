import type { Asignatura } from '../../../types';
import EquipoDocente from '../../profesores/components/EquipoDocente';
import { tabLabel, type Role, type Tab, type TabConfig } from '../../../constants/tabs';
import { AppIcon } from '../../../../../shared/components/AppIcon';

type Props = {
  asignatura: Asignatura;
  isAdmin: boolean;
  role: Role | null;
  setAsignatura: (a: Asignatura) => void;
  /** Secciones visibles, para los accesos rápidos */
  tabs: TabConfig[];
  onNavigate: (tab: Tab) => void;
};

const QUICK_LINKS: Tab[] = ['anuncios', 'materiales', 'tareas', 'calificaciones'];

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="text-sm text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className="min-w-0 text-right text-sm font-semibold text-navy-900 dark:text-white">{children}</dd>
    </div>
  );
}

/** Resumen de la asignatura: qué es, a dónde ir y quién la imparte. */
export default function Info({ asignatura: a, isAdmin, role, setAsignatura, tabs, onNavigate }: Props) {
  const quick = QUICK_LINKS.map((k) => tabs.find((t) => t.key === k)).filter((t): t is TabConfig => !!t);

  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <div className="space-y-6 xl:col-span-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-navy-900 dark:bg-navy-950">
          <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Sobre la asignatura</h3>
          <p className="whitespace-pre-line leading-relaxed text-slate-700 dark:text-slate-300">
            {a.descripcion || 'El profesorado todavía no ha añadido una descripción.'}
          </p>
        </section>

        {quick.length > 0 && (
          <section>
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Accesos rápidos</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {quick.map((t) => (
                <button key={t.key} type="button" onClick={() => onNavigate(t.key)}
                  className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md dark:border-navy-900 dark:bg-navy-950 dark:hover:border-sky-800">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600 transition group-hover:bg-sky-500 group-hover:text-white dark:bg-sky-900/30 dark:text-sky-300">
                    <AppIcon name={t.icon} className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-navy-900 dark:text-white">{tabLabel(t, role)}</span>
                    <span className="block truncate text-sm text-slate-500 dark:text-slate-400">{t.hint}</span>
                  </span>
                  <AppIcon name="chevron-right" className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-sky-500" />
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      <aside className="space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-navy-900 dark:bg-navy-950">
          <h3 className="mb-1 text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Datos</h3>
          <dl className="divide-y divide-slate-100 dark:divide-navy-900">
            <Fact label="Siglas">{a.siglas}</Fact>
            <Fact label="Grado">{a.gradoNombre || '—'}</Fact>
            <Fact label="Aula">{a.aula || 'Virtual'}</Fact>
            <Fact label="Estudiantes">{a.estudianteIds?.length ?? 0}</Fact>
            {a.creadorNombre && <Fact label="Alta por">{a.creadorNombre}</Fact>}
            {a.url && (
              <Fact label="Web">
                <a href={a.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sky-600 hover:underline dark:text-sky-400">Abrir <AppIcon name="link" className="h-3.5 w-3.5" /></a>
              </Fact>
            )}
          </dl>
        </section>
        <EquipoDocente asignatura={a} isAdmin={isAdmin} setAsignatura={setAsignatura} />
      </aside>
    </div>
  );
}
