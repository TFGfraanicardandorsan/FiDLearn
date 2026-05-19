import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext';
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
import  { ALL_TABS, type Tab } from '../constants/tabs';
import { normalizeRole } from '../utils/visibleTabs';
import { EstudiantePanel } from '../modules/estudiantes';
import PanelProfesor from '../modules/profesores/components/ProfesorPanel';
import { useAsignaturaBase } from '../hooks/useAsignaturaBase';
import AsignaturaForm from '../components/AsignaturaForm';
import { useAsignaturaGrupos } from '../modules/grupos/hooks/useAsignaturaGrupos';
import Info from '../modules/info/components/Info';
import InfoAdmin from '../modules/info/components/InfoAdmin';

  export default function AsignaturaDetailPage() {

    const params = useParams<{ id: string }>();
    const id = params.id;
    const isNew = id === 'new';
    const { asignatura, setAsignatura, gradosList,meId,form,update,loading,
      error,saving,handleSubmitAsignatura,navigate } = useAsignaturaBase(id, isNew);
    const gruposHook = useAsignaturaGrupos(Number(id));

    const [tab, setTab] = useState<Tab>(isNew ? 'info' : 'anuncios');
    const auth = useAuth();
    const user = auth.user;

    // Role check
    const isAdmin = user && user.role === 'ROLE_ADMIN';
    const isProfesor = user && user.role === 'ROLE_PROFESOR';
    const isEstudiante = user && user.role === 'ROLE_ESTUDIANTE';
    const canManageContent = isAdmin || isProfesor;
    const role = normalizeRole(user?.role);
    // TABS
    const TABS = ALL_TABS.filter((t) => !t.roles || (role && t.roles.includes(role)));


  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-sky-500 border-t-transparent shadow-sm" />
      </div>
    );
  }

  // ===== NEW ASIGNATURA FORM =====
  if (isNew) {
    return (
    <AsignaturaForm form={form} update={update} gradosList={gradosList} saving={saving} error={error} handleSubmitAsignatura={handleSubmitAsignatura} navigate={navigate} />
    )
  }

  // ===== VIRTUAL CLASSROOM VIEW =====
  return (
    <div>
      {/* Course header */}
     <PanelProfesor asignatura={asignatura} isAdmin={!!isAdmin} setAsignatura={setAsignatura} />

      {/* Tabs */}
      <div className="mb-8 flex gap-1 overflow-x-auto rounded-xl bg-white dark:bg-navy-950 p-1.5 shadow-sm border border-gray-100 dark:border-navy-900 transition-colors no-scrollbar">
        {TABS.map(function (t) {
          const isActive = tab === t.key;
          return (
            <button
              key={t.key}
              onClick={function () { setTab(t.key); }}
              className={'flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 text-xs font-bold transition-all duration-200 ' +
                (isActive
                  ? 'bg-sky-500 text-white shadow-md shadow-sky-500/30'
                  : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-navy-900 hover:text-navy-900 dark:hover:text-white')}
            >
              <span className="text-base">{t.icon}</span> {t.label}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="mb-6 rounded-xl bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-700 dark:text-red-400 border border-red-100 dark:border-red-900/50 shadow-sm animate-shake">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* ===== INFO TAB ADMIN ===== */}
      {tab === 'info' && isAdmin && (!asignatura || !asignatura.gradoId) && (
        <InfoAdmin form={form} update={update} gradosList={gradosList} saving={saving} handleSubmitAsignatura={handleSubmitAsignatura} />
      )}
      {/* ===== INFO TAB ===== */}
      {tab === 'info' && (!isAdmin || (asignatura && asignatura.gradoId)) && (
        <Info asignatura={asignatura} />  )}        

      {/* ===== ANUNCIOS TAB (módulo) ===== */}
      {tab === 'anuncios' && id && !isNew && (
        <AnunciosPanel asignaturaId={Number(id)} canManageContent={!!canManageContent}
          gradosList={gradosList} grupos={gruposHook.grupos} /> )}

      {/* ===== MATERIALES TAB ===== */}
      {tab === 'materiales' && id && !isNew && (
        <CarpetasPanel asignaturaId={Number(id)} canManageContent={!!canManageContent} /> )}

      {/* ===== HORARIOS TAB (módulo) ===== */}
      {tab === 'horarios' && id && !isNew && (
        <HorariosPanel asignaturaId={Number(id)} canManageContent={!!canManageContent}
          aula={asignatura?.aula} siglas={asignatura?.siglas} /> )}

      {/* ===== TAREAS TAB (módulo) ===== */}
      {tab === 'tareas' && id && !isNew && (
        <TareasPanel asignaturaId={Number(id)} canManageContent={!!canManageContent} mode="tareas" /> )}

      {/* ===== EVALUACIONES TAB ===== */}
      {tab === 'evaluaciones' && id && !isNew && (
        <TareasPanel asignaturaId={Number(id)} canManageContent={!!canManageContent} mode="evaluaciones" /> )}

      {/* ===== SIMULACROS TAB ===== */}
      {tab === 'simulacros' && id && !isNew && (
        <TareasPanel asignaturaId={Number(id)} canManageContent={!!canManageContent} mode="simulacros" /> )}

      {/* ===== FOROS TAB ===== */}
      {tab === 'foro' && id && !isNew && ( <ForoPanel asignaturaId={Number(id)} /> )}

      {/* ===== GRUPOS TAB ===== */}
      {tab === 'grupos' && id && !isNew && (
        <GruposPanel asignaturaId={Number(id)} canManageContent={!!canManageContent} meId={Number(meId)} isEstudiante = {!!isEstudiante} /> )}

      {/* ===== CALIFICACIONES TAB ===== */}
      {tab === 'calificaciones' && id && !isNew && (
        <EntregasPanel asignaturaId={Number(id)} isEstudiante={!!isEstudiante} profesoresIds={asignatura?.profesorIds || []} /> )}

      {/* ===== ASISTENCIA TAB ===== */}
      {tab === 'asistencia' && id && !isNew && (
        <AsistenciaPanel asignaturaId={Number(id)} canManageContent={!!canManageContent}
          isEstudiante={!!isEstudiante} meId={meId}
          estudianteIds={asignatura && asignatura.estudianteIds ? asignatura.estudianteIds : []} /> )}

      {/* ===== PROGRESO TAB (módulo) ===== */}
      {tab === 'progreso' && id && !isNew &&  ( <ProgresoPanel asignaturaId={Number(id)} /> )}

      {/* ===== RUBRICAS TAB ===== */}
      {tab === 'rubricas' && id && !isNew 
      && ( <RubricasPanel asignaturaId={Number(id)} canManageContent={!!canManageContent} /> )}

      {/* ===== ESTUDIANTES TAB ===== */}
      {tab === 'estudiantes' && isAdmin && (
        <EstudiantePanel asignaturaId={Number(id)} asignatura={asignatura} setAsignatura={setAsignatura} /> )}

      {/* ===== LOGROS TAB (módulo) ===== */}
      {tab === 'logros' && id && !isNew && ( <LogrosPanel asignaturaId={Number(id)} isAdmin={!!isAdmin} />)}

      {/* ====== TUTORÍAS TAB (módulo) ===== */}
      {tab === 'tutorias' && id && !isNew 
      && ( <TutoriasPanel asignaturaId={Number(id)} canManageContent={!!canManageContent} /> )}

    </div>
  );
}