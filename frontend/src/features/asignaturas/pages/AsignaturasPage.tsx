import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext';
import { asignaturasApi } from '../api/asignaturas';
import type { Asignatura } from '../types';
import AsignaturaCard from '../components/AsignaturaCard';
import ImportAsignaturasModal from '../components/ImportAsignaturasModal';
import { AppIcon } from '../../../shared/components/AppIcon';

type View = 'mias' | 'todas';

function normalize(text: string | undefined | null) {
  return (text ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

function SkeletonGrid() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="Cargando asignaturas">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-64 animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-navy-900 dark:bg-navy-950">
          <div className="h-28 bg-slate-200 dark:bg-navy-900" />
          <div className="space-y-3 p-5"><div className="h-3 w-3/4 rounded bg-slate-200 dark:bg-navy-900" /><div className="h-3 w-1/2 rounded bg-slate-200 dark:bg-navy-900" /></div>
        </div>
      ))}
    </div>
  );
}

export default function AsignaturasPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ROLE_ADMIN';
  const isEstudiante = user?.role === 'ROLE_ESTUDIANTE';
  const isProfesor = user?.role === 'ROLE_PROFESOR';

  const [all, setAll] = useState<Asignatura[]>([]);
  const [mineIds, setMineIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [view, setView] = useState<View>(isAdmin ? 'todas' : 'mias');
  const [query, setQuery] = useState('');
  const [grado, setGrado] = useState<string>('');
  const [showImport, setShowImport] = useState(false);
  const [enrollingId, setEnrollingId] = useState<number | null>(null);
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [allRes, mineRes] = await Promise.all([asignaturasApi.getAll(), asignaturasApi.getMine()]);
      setAll(allRes.data);
      setMineIds(new Set(mineRes.data.map((a) => a.id)));
    } catch {
      setError('No hemos podido cargar las asignaturas.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const grados = useMemo(() => {
    const map = new Map<string, string>();
    all.forEach((a) => { if (a.gradoId) map.set(String(a.gradoId), a.gradoNombre || `Grado ${a.gradoId}`); });
    return [...map.entries()].sort((x, y) => x[1].localeCompare(y[1]));
  }, [all]);

  const mineCount = isAdmin ? all.length : all.filter((a) => mineIds.has(a.id)).length;

  const visible = useMemo(() => {
    const q = normalize(query.trim());
    return all.filter((a) => {
      if (view === 'mias' && !isAdmin && !mineIds.has(a.id)) return false;
      if (grado && String(a.gradoId) !== grado) return false;
      if (!q) return true;
      return [a.nombre, a.siglas, a.descripcion, a.gradoNombre, a.aula].some((f) => normalize(f).includes(q));
    });
  }, [all, mineIds, view, grado, query, isAdmin]);

  const membershipOf = (a: Asignatura): 'imparte' | 'inscrito' | null => {
    if (!mineIds.has(a.id) || isAdmin) return null;
    return isProfesor ? 'imparte' : 'inscrito';
  };

  const handleEnroll = async (a: Asignatura) => {
    setEnrollingId(a.id); setNotice(''); setError('');
    try {
      const res = await asignaturasApi.inscribirse(a.id);
      setAll((prev) => prev.map((x) => (x.id === a.id ? res.data : x)));
      setMineIds((prev) => new Set(prev).add(a.id));
      setNotice(`Te has inscrito en ${a.nombre}. Ya la tienes en «Mis asignaturas».`);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'No se ha podido completar la inscripción.');
    } finally {
      setEnrollingId(null);
    }
  };

  const handleDelete = async (a: Asignatura) => {
    if (!confirm(`¿Eliminar «${a.nombre}»? Se borrarán también sus grupos, carpetas y valoraciones. Esta acción no se puede deshacer.`)) return;
    try {
      await asignaturasApi.delete(a.id);
      setAll((prev) => prev.filter((x) => x.id !== a.id));
    } catch (err: any) {
      setError(err?.response?.data?.message || 'No se ha podido eliminar la asignatura. Puede que tenga contenido asociado.');
    }
  };

  const subtitle = isAdmin
    ? 'Gestiona el catálogo académico: crea, importa y organiza asignaturas.'
    : isProfesor
      ? 'Las asignaturas que impartes y el resto del catálogo del centro.'
      : 'Tus asignaturas y el catálogo para inscribirte en nuevas.';

  const tabs: { key: View; label: string; count: number }[] = [
    { key: 'mias', label: isProfesor ? 'Las que imparto' : 'Mis asignaturas', count: mineCount },
    { key: 'todas', label: isEstudiante ? 'Catálogo' : 'Todas', count: all.length },
  ];

  const filtersActive = query.trim() !== '' || grado !== '';

  return (
    <div className="mx-auto max-w-7xl">
      {/* Cabecera */}
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-navy-900 dark:text-white sm:text-3xl">Asignaturas</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
        </div>
        {isAdmin && (
          <div className="flex gap-2">
            <button type="button" onClick={() => setShowImport(true)} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 shadow-sm transition hover:bg-slate-50 dark:border-navy-800 dark:bg-navy-950 dark:text-white dark:hover:bg-navy-900">
              <AppIcon name="upload" className="h-4 w-4" /> Importar CSV
            </button>
            <Link to="/asignaturas/new" className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-600">
              <AppIcon name="plus" className="h-4 w-4" /> Nueva asignatura
            </Link>
          </div>
        )}
      </header>

      {/* Barra de filtros */}
      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        {!isAdmin && (
          <div role="tablist" aria-label="Vista" className="inline-flex shrink-0 rounded-xl bg-slate-100 p-1 dark:bg-navy-900">
            {tabs.map((t) => (
              <button key={t.key} role="tab" type="button" aria-selected={view === t.key} onClick={() => setView(t.key)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${view === t.key ? 'bg-white text-navy-900 shadow-sm dark:bg-navy-950 dark:text-white' : 'text-slate-500 hover:text-navy-900 dark:text-slate-400 dark:hover:text-white'}`}>
                {t.label}
                <span className={`rounded-full px-2 py-0.5 text-xs ${view === t.key ? 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300' : 'bg-slate-200 text-slate-600 dark:bg-navy-800 dark:text-slate-300'}`}>{t.count}</span>
              </button>
            ))}
          </div>
        )}
        <div className="relative flex-1">
          <AppIcon name="search" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por nombre, siglas, grado o aula…" aria-label="Buscar asignaturas"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm shadow-sm placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 dark:border-navy-800 dark:bg-navy-950 dark:text-white" />
        </div>
        {grados.length > 1 && (
          <select value={grado} onChange={(e) => setGrado(e.target.value)} aria-label="Filtrar por grado"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-navy-900 shadow-sm focus:border-sky-500 focus:outline-none dark:border-navy-800 dark:bg-navy-950 dark:text-white lg:w-64">
            <option value="">Todos los grados</option>
            {grados.map(([id, nombre]) => <option key={id} value={id}>{nombre}</option>)}
          </select>
        )}
      </div>

      {notice && (
        <div role="status" className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-900/20 dark:text-emerald-300">
          <span className="inline-flex items-center gap-2"><AppIcon name="check" className="h-4 w-4" />{notice}</span>
          <button type="button" onClick={() => setNotice('')} aria-label="Cerrar aviso"><AppIcon name="x" className="h-4 w-4" /></button>
        </div>
      )}
      {error && (
        <div role="alert" className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-300">
          <span>{error}</span>
          <button type="button" onClick={() => void load()} className="font-semibold underline">Reintentar</button>
        </div>
      )}

      {loading ? (
        <SkeletonGrid />
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-navy-800 dark:bg-navy-950">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-500 dark:bg-sky-900/30"><AppIcon name="book" className="h-6 w-6" /></div>
          {filtersActive ? (
            <>
              <p className="font-semibold text-navy-900 dark:text-white">Ninguna asignatura coincide con tu búsqueda</p>
              <button type="button" onClick={() => { setQuery(''); setGrado(''); }} className="mt-3 text-sm font-semibold text-sky-600 hover:underline">Quitar filtros</button>
            </>
          ) : view === 'mias' && !isAdmin ? (
            <>
              <p className="font-semibold text-navy-900 dark:text-white">{isProfesor ? 'Aún no tienes asignaturas asignadas' : 'Aún no estás inscrito en ninguna asignatura'}</p>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">{isProfesor ? 'Administración te asignará a tus asignaturas. Mientras, puedes consultar el catálogo.' : 'Explora el catálogo e inscríbete en las asignaturas que vas a cursar.'}</p>
              <button type="button" onClick={() => setView('todas')} className="mt-4 rounded-xl bg-sky-500 px-4 py-2 text-sm font-bold text-white transition hover:bg-sky-600">{isEstudiante ? 'Explorar catálogo' : 'Ver todas'}</button>
            </>
          ) : (
            <>
              <p className="font-semibold text-navy-900 dark:text-white">Todavía no hay asignaturas</p>
              {isAdmin && <p className="mt-1 text-sm text-slate-500">Crea la primera o impórtalas desde un CSV.</p>}
            </>
          )}
        </div>
      ) : (
        <>
          <p className="mb-3 text-xs font-medium text-slate-500 dark:text-slate-400">{visible.length} {visible.length === 1 ? 'asignatura' : 'asignaturas'}</p>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((a) => (
              <AsignaturaCard
                key={a.id}
                asignatura={a}
                membership={membershipOf(a)}
                canEnroll={!!isEstudiante}
                enrolling={enrollingId === a.id}
                onEnroll={() => void handleEnroll(a)}
                canDelete={!!isAdmin}
                onDelete={() => void handleDelete(a)}
              />
            ))}
          </div>
        </>
      )}

      <ImportAsignaturasModal open={showImport} onClose={() => setShowImport(false)} onImported={() => void load()} />
    </div>
  );
}
