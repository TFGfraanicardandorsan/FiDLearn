import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext';
import { AppIcon, type IconName } from '../../../shared/components/AppIcon';
import Loading from '../../../shared/components/Loading';
import { seguimientoApi } from '../api/seguimiento';
import type { IndicadorAsignatura, ResumenSeguimiento } from '../types';
import RiesgoAlumnoList from '../components/RiesgoAlumnoList';
import UmbralesForm from '../components/UmbralesForm';

type Vista = 'alumnos' | 'indicadores' | 'umbrales';

/** Cifra destacada. El color solo acompaña al icono; el número va siempre en color de texto. */
function StatTile({ label, value, icon, tone, hint }: { label: string; value: number | string; icon: IconName; tone: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-navy-900 dark:bg-navy-950">
      <div className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
        <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${tone}`}><AppIcon name={icon} className="h-4 w-4" /></span>
        {label}
      </div>
      <p className="mt-3 text-3xl font-bold tabular-nums tracking-tight text-navy-900 dark:text-white">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
    </div>
  );
}

const fmt = (n: number | null, suffix = '') => (n === null ? '—' : `${n.toLocaleString('es-ES', { maximumFractionDigits: 1 })}${suffix}`);

function IndicadoresTable({ filas }: { filas: IndicadorAsignatura[] }) {
  if (filas.length === 0) return <p className="text-sm text-slate-500">No hay asignaturas que mostrar.</p>;
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-navy-900 dark:bg-navy-950">
      <table className="w-full min-w-[720px] text-sm">
        <caption className="sr-only">Indicadores académicos por asignatura</caption>
        <thead>
          <tr className="border-b border-slate-200 text-left text-xs font-bold uppercase tracking-wider text-slate-500 dark:border-navy-900">
            <th scope="col" className="px-4 py-3">Asignatura</th>
            <th scope="col" className="px-4 py-3 text-right">Estudiantes</th>
            <th scope="col" className="px-4 py-3 text-right">Asistencia</th>
            <th scope="col" className="px-4 py-3 text-right">Entregas</th>
            <th scope="col" className="px-4 py-3 text-right">Nota media</th>
            <th scope="col" className="px-4 py-3 text-right">En riesgo</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-navy-900">
          {filas.map((f) => (
            <tr key={f.asignaturaId} className="transition hover:bg-slate-50 dark:hover:bg-navy-900/60">
              <th scope="row" className="px-4 py-3 text-left font-normal">
                <Link to={`/asignaturas/${f.asignaturaId}?seccion=riesgo`} className="font-semibold text-navy-900 hover:text-sky-600 dark:text-white">{f.nombre}</Link>
                <span className="block text-xs text-slate-500">{f.siglas}{f.gradoNombre ? ` · ${f.gradoNombre}` : ''}</span>
              </th>
              <td className="px-4 py-3 text-right tabular-nums text-navy-900 dark:text-white">{f.estudiantes}</td>
              <td className="px-4 py-3 text-right tabular-nums text-navy-900 dark:text-white">{fmt(f.asistenciaMedia, ' %')}</td>
              <td className="px-4 py-3 text-right tabular-nums text-navy-900 dark:text-white">{fmt(f.tasaEntrega, ' %')}</td>
              <td className="px-4 py-3 text-right tabular-nums text-navy-900 dark:text-white">{fmt(f.notaMedia)}</td>
              <td className="px-4 py-3 text-right">
                {f.riesgoAlto + f.riesgoMedio === 0 ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300"><AppIcon name="check" className="h-3.5 w-3.5" /> Ninguno</span>
                ) : (
                  <span className="inline-flex flex-wrap justify-end gap-1.5 text-xs font-semibold">
                    {f.riesgoAlto > 0 && <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-red-700 dark:bg-red-900/30 dark:text-red-300"><AppIcon name="alert" className="h-3 w-3" />{f.riesgoAlto} alto</span>}
                    {f.riesgoMedio > 0 && <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300"><AppIcon name="alert" className="h-3 w-3" />{f.riesgoMedio} medio</span>}
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function SeguimientoPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ROLE_ADMIN';
  const [data, setData] = useState<ResumenSeguimiento | null>(null);
  const [error, setError] = useState('');
  const [vista, setVista] = useState<Vista>('alumnos');
  const [descargando, setDescargando] = useState(false);

  const load = useCallback(() => {
    setError('');
    seguimientoApi.resumen().then((r) => setData(r.data)).catch(() => setError('No hemos podido calcular el seguimiento.'));
  }, []);
  useEffect(load, [load]);

  if (user && user.role === 'ROLE_ESTUDIANTE') {
    return <p className="py-12 text-center text-slate-500">Esta sección es para el profesorado y la administración.</p>;
  }
  if (!data && !error) return <Loading />;

  const vistas: { key: Vista; label: string }[] = [
    { key: 'alumnos', label: 'Alumnos en riesgo' },
    { key: 'indicadores', label: 'Indicadores por asignatura' },
    ...(isAdmin ? [{ key: 'umbrales' as Vista, label: 'Umbrales' }] : []),
  ];

  const descargar = async () => {
    setDescargando(true);
    try { await seguimientoApi.descargarIndicadores(); } catch { setError('No se ha podido descargar el informe.'); } finally { setDescargando(false); }
  };

  return (
    <div className="mx-auto max-w-7xl">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-navy-900 dark:text-white sm:text-3xl">Seguimiento</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {isAdmin ? 'Alerta temprana de abandono e indicadores de todo el centro.' : 'Alumnos de tus asignaturas que pueden necesitar ayuda, y por qué.'}
          </p>
        </div>
        <div className="flex gap-2 print:hidden">
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 shadow-sm transition hover:bg-slate-50 dark:border-navy-800 dark:bg-navy-950 dark:text-white dark:hover:bg-navy-900">
            <AppIcon name="printer" className="h-4 w-4" /> Imprimir / PDF
          </button>
          <button type="button" onClick={() => void descargar()} disabled={descargando} className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-600 disabled:opacity-60">
            <AppIcon name="download" className="h-4 w-4" /> {descargando ? 'Generando…' : 'Excel (CSV)'}
          </button>
        </div>
      </header>

      {error && <div role="alert" className="mb-5 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-300"><span>{error}</span><button type="button" onClick={load} className="font-semibold underline">Reintentar</button></div>}

      {data && (
        <>
          <section aria-label="Cifras clave" className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatTile label="Estudiantes" value={data.totalEstudiantes} icon="users" tone="bg-sky-50 text-sky-600 dark:bg-sky-900/30 dark:text-sky-300" hint={`${data.indicadores.length} asignaturas`} />
            <StatTile label="Riesgo alto" value={data.totalRiesgoAlto} icon="alert" tone="bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-300" hint="Contactar esta semana" />
            <StatTile label="Riesgo medio" value={data.totalRiesgoMedio} icon="alert" tone="bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300" hint="Vigilar" />
            <StatTile label="Sin alertas" value={data.totalEstudiantes > 0 ? `${Math.round(Math.max(0, data.totalEstudiantes - data.totalRiesgoAlto - data.totalRiesgoMedio) * 100 / data.totalEstudiantes)} %` : '—'} icon="check" tone="bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300" hint="de los estudiantes" />
          </section>

          <div role="tablist" aria-label="Vista" className="mb-5 flex gap-1 overflow-x-auto border-b border-slate-200 dark:border-navy-900 print:hidden">
            {vistas.map((v) => (
              <button key={v.key} role="tab" type="button" aria-selected={vista === v.key} onClick={() => setVista(v.key)}
                className={`-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-semibold transition ${vista === v.key ? 'border-sky-500 text-sky-700 dark:text-sky-300' : 'border-transparent text-slate-500 hover:text-navy-900 dark:hover:text-white'}`}>
                {v.label}
              </button>
            ))}
          </div>

          {vista === 'alumnos' && <RiesgoAlumnoList alumnos={data.alumnosEnRiesgo} showAsignatura />}
          {vista === 'indicadores' && <IndicadoresTable filas={data.indicadores} />}
          {vista === 'umbrales' && isAdmin && <UmbralesForm onSaved={load} />}
        </>
      )}
    </div>
  );
}
