import { useEffect, useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext';
import Loading from '../../../shared/components/Loading';
import { AsistenciaPanel } from '../modules/asistencia';
import { EntregasPanel } from '../modules/entregas';
import { CarpetasPanel } from '../modules/carpetas';
import { AnunciosPanel } from '../modules/anuncios';
import { HorariosPanel } from '../modules/horarios';
import { RubricasPanel } from '../modules/rubricas';
import { TareasPanel } from '../modules/tareas';
import { ForoPanel } from '../modules/foro';
import { LogrosPanel } from '../modules/logros';
import { ProgresoPanel } from '../modules/progreso';
import { TutoriasPanel } from '../modules/tutorias';
import { GruposPanel } from '../modules/grupos';
import { EstudiantePanel } from '../modules/estudiantes';
import { isTab, tabLabel, type Tab } from '../constants/tabs';
import { getVisibleTabs, normalizeRole } from '../utils/visibleTabs';
import { useAsignaturaBase } from '../hooks/useAsignaturaBase';
import { useAsignaturaGrupos } from '../modules/grupos/hooks/useAsignaturaGrupos';
import AsignaturaForm from '../components/AsignaturaForm';
import CourseHeader from '../components/CourseHeader';
import CourseNav from '../components/CourseNav';
import Info from '../modules/info/components/Info';
import InfoAdmin from '../modules/info/components/InfoAdmin';
import { AppIcon } from '../../../shared/components/AppIcon';
import RiesgoAsignaturaPanel from '../../seguimiento/components/RiesgoAsignaturaPanel';

export default function AsignaturaDetailPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === 'new';
  const asignaturaId = Number(id);
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    asignatura, setAsignatura, gradosList, meId, form, update, loading, error, saving,
    handleSubmitAsignatura, navigate, editing, setEditing, cancelEditing,
  } = useAsignaturaBase(id, isNew);
  const gruposHook = useAsignaturaGrupos(asignaturaId);

  const { user } = useAuth();
  const role = normalizeRole(user?.role);
  const isAdmin = role === 'ROLE_ADMIN';
  const isEstudiante = role === 'ROLE_ESTUDIANTE';
  const canManageContent = isAdmin || role === 'ROLE_PROFESOR';

  const tabs = useMemo(() => getVisibleTabs(role), [role]);
  const requested = searchParams.get('seccion');
  const tab: Tab = isTab(requested) && tabs.some((t) => t.key === requested) ? requested : 'info';
  const activeTab = tabs.find((t) => t.key === tab);

  // La sección vive en la URL: se puede compartir, recargar y usar «atrás».
  const selectTab = (next: Tab) => {
    if (next !== 'info') setEditing(false);
    setSearchParams(next === 'info' ? {} : { seccion: next });
  };

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [tab]);

  if (loading) return <Loading />;

  if (isNew) {
    return <AsignaturaForm form={form} update={update} gradosList={gradosList} saving={saving} error={error} handleSubmitAsignatura={handleSubmitAsignatura} navigate={navigate} />;
  }

  if (!asignatura) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-navy-900"><AppIcon name="book" className="h-6 w-6" /></div>
        <p className="font-semibold text-navy-900 dark:text-white">{error || 'No encontramos esta asignatura.'}</p>
        <Link to="/asignaturas" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-sky-600 hover:underline"><AppIcon name="arrow-left" className="h-4 w-4" /> Volver a asignaturas</Link>
      </div>
    );
  }

  const panel = (() => {
    switch (tab) {
      case 'info':
        return isAdmin && editing
          ? <InfoAdmin form={form} update={update} gradosList={gradosList} saving={saving} handleSubmitAsignatura={handleSubmitAsignatura} onCancel={cancelEditing} />
          : <Info asignatura={asignatura} isAdmin={isAdmin} role={role} setAsignatura={setAsignatura} tabs={tabs} onNavigate={selectTab} />;
      case 'anuncios':
        return <AnunciosPanel asignaturaId={asignaturaId} canManageContent={canManageContent} gradosList={gradosList} grupos={gruposHook.grupos} />;
      case 'materiales':
        return <CarpetasPanel asignaturaId={asignaturaId} canManageContent={canManageContent} />;
      case 'horarios':
        return <HorariosPanel asignaturaId={asignaturaId} canManageContent={canManageContent} aula={asignatura.aula} siglas={asignatura.siglas} />;
      case 'tareas':
      case 'evaluaciones':
      case 'simulacros':
        return <TareasPanel key={tab} asignaturaId={asignaturaId} canManageContent={canManageContent} mode={tab} />;
      case 'foro':
        return <ForoPanel asignaturaId={asignaturaId} />;
      case 'grupos':
        return <GruposPanel asignaturaId={asignaturaId} canManageContent={canManageContent} meId={Number(meId)} isEstudiante={isEstudiante} />;
      case 'calificaciones':
        return <EntregasPanel asignaturaId={asignaturaId} isEstudiante={isEstudiante} profesoresIds={asignatura.profesorIds || []} />;
      case 'asistencia':
        return <AsistenciaPanel asignaturaId={asignaturaId} canManageContent={canManageContent} isEstudiante={isEstudiante} meId={meId} estudianteIds={asignatura.estudianteIds || []} />;
      case 'progreso':
        return <ProgresoPanel asignaturaId={asignaturaId} />;
      case 'rubricas':
        return <RubricasPanel asignaturaId={asignaturaId} canManageContent={canManageContent} />;
      case 'logros':
        return <LogrosPanel asignaturaId={asignaturaId} isAdmin={isAdmin} />;
      case 'tutorias':
        return <TutoriasPanel asignaturaId={asignaturaId} canManageContent={canManageContent} />;
      case 'riesgo':
        return canManageContent ? <RiesgoAsignaturaPanel asignaturaId={asignaturaId} /> : null;
      case 'estudiantes':
        return isAdmin ? <EstudiantePanel asignaturaId={asignaturaId} asignatura={asignatura} setAsignatura={setAsignatura} /> : null;
      default:
        return null;
    }
  })();

  return (
    <div className="mx-auto max-w-7xl">
      <CourseHeader asignatura={asignatura} canEdit={isAdmin} onEdit={() => { selectTab('info'); setEditing(true); }} />

      <div className="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <CourseNav tabs={tabs} active={tab} role={role} onSelect={selectTab} />

        <main className="min-w-0">
          {activeTab && tab !== 'info' && (
            <div className="mb-5">
              <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight text-navy-900 dark:text-white">
                <AppIcon name={activeTab.icon} className="h-5 w-5 text-sky-500" /> {tabLabel(activeTab, role)}
              </h2>
              <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{activeTab.hint}</p>
            </div>
          )}
          {error && (
            <div role="alert" className="mb-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-400">{error}</div>
          )}
          {panel}
        </main>
      </div>
    </div>
  );
}
