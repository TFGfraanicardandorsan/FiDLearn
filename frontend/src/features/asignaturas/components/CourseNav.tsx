import { TAB_GROUPS, tabLabel, type Role, type Tab, type TabConfig } from '../constants/tabs';
import { AppIcon } from '../../../shared/components/AppIcon';

type Props = {
  tabs: TabConfig[];
  active: Tab;
  role: Role | null;
  onSelect: (tab: Tab) => void;
};

/**
 * Navegación de la asignatura: menú lateral agrupado en escritorio y selector
 * nativo (accesible y cómodo con el pulgar) en móvil.
 */
export default function CourseNav({ tabs, active, role, onSelect }: Props) {
  const groups = TAB_GROUPS
    .map((g) => ({ ...g, items: tabs.filter((t) => t.group === g.key) }))
    .filter((g) => g.items.length > 0);

  return (
    <>
      <div className="lg:hidden">
        <label htmlFor="course-section" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">Sección</label>
        <select id="course-section" value={active} onChange={(e) => onSelect(e.target.value as Tab)}
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-navy-900 shadow-sm focus:border-sky-500 focus:outline-none dark:border-navy-800 dark:bg-navy-950 dark:text-white">
          {groups.map((g) => g.label
            ? <optgroup key={g.key} label={g.label}>{g.items.map((t) => <option key={t.key} value={t.key}>{tabLabel(t, role)}</option>)}</optgroup>
            : g.items.map((t) => <option key={t.key} value={t.key}>{tabLabel(t, role)}</option>))}
        </select>
      </div>

      <nav aria-label="Secciones de la asignatura" className="hidden lg:block">
        <div className="sticky top-24 space-y-5 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-navy-900 dark:bg-navy-950">
          {groups.map((g) => (
            <div key={g.key}>
              {g.label && <p className="mb-1 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">{g.label}</p>}
              <ul className="space-y-0.5">
                {g.items.map((t) => {
                  const isActive = t.key === active;
                  return (
                    <li key={t.key}>
                      <button type="button" onClick={() => onSelect(t.key)} aria-current={isActive ? 'page' : undefined}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium transition ${isActive
                          ? 'bg-sky-50 font-semibold text-sky-700 dark:bg-sky-900/30 dark:text-sky-300'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-navy-900 dark:text-slate-300 dark:hover:bg-navy-900 dark:hover:text-white'}`}>
                        <AppIcon name={t.icon} className={`h-4 w-4 shrink-0 ${isActive ? 'text-sky-500' : 'text-slate-400'}`} />
                        <span className="truncate">{tabLabel(t, role)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </nav>
    </>
  );
}
