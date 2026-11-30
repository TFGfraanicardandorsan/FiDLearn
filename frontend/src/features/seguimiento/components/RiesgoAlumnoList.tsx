import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppIcon } from '../../../shared/components/AppIcon';
import type { NivelRiesgo, RiesgoAlumno, Severidad } from '../types';

/** Nivel de riesgo: color de estado SIEMPRE acompañado de icono y texto. */
export function NivelBadge({ nivel }: { nivel: NivelRiesgo }) {
  const map = {
    ALTO: { label: 'Riesgo alto', icon: 'alert' as const, cls: 'bg-red-50 text-red-700 ring-red-200 dark:bg-red-900/30 dark:text-red-300 dark:ring-red-900' },
    MEDIO: { label: 'Riesgo medio', icon: 'alert' as const, cls: 'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:ring-amber-900' },
    BAJO: { label: 'Sin alertas', icon: 'check' as const, cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:ring-emerald-900' },
  }[nivel];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${map.cls}`}>
      <AppIcon name={map.icon} className="h-3.5 w-3.5" /> {map.label}
    </span>
  );
}

const severityDot: Record<Severidad, string> = {
  ALTA: 'bg-red-500',
  MEDIA: 'bg-amber-500',
  BAJA: 'bg-slate-400',
};

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-400">{label}</dt>
      <dd className="text-sm font-semibold tabular-nums text-navy-900 dark:text-white">{value}</dd>
    </div>
  );
}

function fmt(n: number | null | undefined, suffix = '') {
  return n === null || n === undefined ? '—' : `${n.toLocaleString('es-ES', { maximumFractionDigits: 1 })}${suffix}`;
}

function AlumnoItem({ r, showAsignatura }: { r: RiesgoAlumno; showAsignatura: boolean }) {
  const asunto = encodeURIComponent(`${r.asignaturaNombre}: ¿cómo lo llevas?`);
  return (
    <li className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-navy-900 dark:bg-navy-950">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="truncate font-semibold text-navy-900 dark:text-white">{r.nombre} {r.apellido}</p>
          {showAsignatura && (
            <Link to={`/asignaturas/${r.asignaturaId}?seccion=riesgo`} className="text-sm text-slate-500 hover:text-sky-600 dark:text-slate-400">
              {r.asignaturaNombre} <span className="font-semibold">· {r.asignaturaSiglas}</span>
            </Link>
          )}
        </div>
        <NivelBadge nivel={r.nivel} />
      </div>

      {r.motivos.length > 0 && (
        <ul className="mt-3 space-y-1.5" aria-label="Motivos">
          {r.motivos.map((m) => (
            <li key={m.texto} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
              <span aria-hidden="true" className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${severityDot[m.severidad]}`} />
              {m.texto}
            </li>
          ))}
        </ul>
      )}

      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 dark:border-navy-900 sm:grid-cols-4">
        <Metric label="Asistencia" value={fmt(r.porcentajeAsistencia, ' %')} />
        <Metric label="Pendientes" value={`${r.vencidasSinEntregar} de ${r.tareasVencidas}`} />
        <Metric label="Nota media" value={fmt(r.notaMedia)} />
        <Metric label="Última actividad" value={r.diasSinActividad === null ? 'Nunca' : r.diasSinActividad === 0 ? 'Hoy' : `Hace ${r.diasSinActividad} d`} />
      </dl>

      {r.nivel !== 'BAJO' && (
        <div className="mt-4 flex flex-wrap gap-2">
          <a href={`mailto:${r.email}?subject=${asunto}`} className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-sky-600">
            <AppIcon name="mail" className="h-3.5 w-3.5" /> Escribirle
          </a>
          <Link to={`/asignaturas/${r.asignaturaId}?seccion=tutorias`} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-navy-900 transition hover:bg-slate-50 dark:border-navy-800 dark:text-white dark:hover:bg-navy-900">
            <AppIcon name="clock" className="h-3.5 w-3.5" /> Proponer tutoría
          </Link>
        </div>
      )}
    </li>
  );
}

type Filtro = 'riesgo' | 'ALTO' | 'MEDIO' | 'todos';

/** Lista filtrable de alumnos con su riesgo, motivos y acciones. */
export default function RiesgoAlumnoList({ alumnos, showAsignatura = false, allowAll = false }: {
  alumnos: RiesgoAlumno[]; showAsignatura?: boolean; allowAll?: boolean;
}) {
  const [filtro, setFiltro] = useState<Filtro>('riesgo');
  const [q, setQ] = useState('');

  const counts = useMemo(() => ({
    ALTO: alumnos.filter((a) => a.nivel === 'ALTO').length,
    MEDIO: alumnos.filter((a) => a.nivel === 'MEDIO').length,
  }), [alumnos]);

  const visibles = alumnos.filter((a) => {
    if (filtro === 'riesgo' && a.nivel === 'BAJO') return false;
    if ((filtro === 'ALTO' || filtro === 'MEDIO') && a.nivel !== filtro) return false;
    const term = q.trim().toLowerCase();
    return !term || `${a.nombre} ${a.apellido} ${a.asignaturaNombre}`.toLowerCase().includes(term);
  });

  const opciones: { key: Filtro; label: string }[] = [
    { key: 'riesgo', label: `En riesgo (${counts.ALTO + counts.MEDIO})` },
    { key: 'ALTO', label: `Alto (${counts.ALTO})` },
    { key: 'MEDIO', label: `Medio (${counts.MEDIO})` },
    ...(allowAll ? [{ key: 'todos' as Filtro, label: `Todos (${alumnos.length})` }] : []),
  ];

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div role="group" aria-label="Filtrar por nivel" className="inline-flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 dark:bg-navy-900">
          {opciones.map((o) => (
            <button key={o.key} type="button" aria-pressed={filtro === o.key} onClick={() => setFiltro(o.key)}
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${filtro === o.key ? 'bg-white text-navy-900 shadow-sm dark:bg-navy-950 dark:text-white' : 'text-slate-500 hover:text-navy-900 dark:text-slate-400 dark:hover:text-white'}`}>
              {o.label}
            </button>
          ))}
        </div>
        <div className="relative flex-1">
          <AppIcon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar alumno o asignatura…" aria-label="Buscar alumno"
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-navy-800 dark:bg-navy-950 dark:text-white" />
        </div>
      </div>

      {visibles.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-navy-800 dark:bg-navy-950">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30"><AppIcon name="check" className="h-5 w-5" /></div>
          <p className="font-semibold text-navy-900 dark:text-white">{filtro === 'todos' || q ? 'Ningún alumno coincide' : 'Nadie en riesgo con este filtro'}</p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Las alertas se recalculan cada vez que abres esta página.</p>
        </div>
      ) : (
        <ul className="grid gap-4 xl:grid-cols-2">
          {visibles.map((r) => <AlumnoItem key={`${r.asignaturaId}-${r.estudianteId}`} r={r} showAsignatura={showAsignatura} />)}
        </ul>
      )}
    </div>
  );
}
