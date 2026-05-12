import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext';
import { gruposApi, tutoriasApi } from '../../../api/endpoints';
import { asignaturasApi } from '../api/asignaturas';
import { gradosApi } from '../../grados/api/grados';
import type { Grupo, HorarioTutoria, CreateHorarioTutoria, SolicitudTutoria } from '../../../types';
import type { Asignatura } from '../types';
import type { Grado } from '../../grados/types';
import { usuariosApi } from '../../auth/api/endpointsApi';
import type { Usuario } from '../../auth/types';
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
import  { ALL_TABS, type Tab } from '../constants/tabs';
import { normalizeRole } from '../utils/visibleTabs';

  export default function AsignaturaDetailPage() {
  // Estado para asignar profesor
  var profesorSearchState = useState('');
  var profesorSearch = profesorSearchState[0];
  var setProfesorSearch = profesorSearchState[1];
  var profesorResultsState = useState([] as Usuario[]);
  var profesorResults = profesorResultsState[0];
  var setProfesorResults = profesorResultsState[1];
  var asignandoProfesorState = useState(false);
  var asignandoProfesor = asignandoProfesorState[0];
  var setAsignandoProfesor = asignandoProfesorState[1];

  var params = useParams<{ id: string }>();
  var id = params.id;
  var navigate = useNavigate();
  var auth = useAuth();
  var user = auth.user;
  var isNew = id === 'new';

  var asignaturaState = useState<Asignatura | null>(null);
  var asignatura = asignaturaState[0];
  var setAsignatura = asignaturaState[1];

  var tabState = useState<Tab>(isNew ? 'info' : 'anuncios');
  var tab = tabState[0];
  var setTab = tabState[1];

  var loadingState = useState(!isNew);
  var loading = loadingState[0];
  var setLoading = loadingState[1];

  var errorState = useState('');
  var error = errorState[0];
  var setError = errorState[1];

  var formState = useState<Partial<Asignatura>>({ nombre: '', descripcion: '', url: '', aula: '', siglas: '', gradoId: 0 });
  var form = formState[0];
  var setForm = formState[1];

  var gradosListState = useState<Grado[]>([]);
  var gradosList = gradosListState[0];
  var setGradosList = gradosListState[1];

  var savingState = useState(false);
  var saving = savingState[0];
  var setSaving = savingState[1];

  var isEstudiante = user && user.role === 'ROLE_ESTUDIANTE';

  // Grupos
  var gruposState = useState<Grupo[]>([]);
  var grupos = gruposState[0];
  var setGrupos = gruposState[1];
  var showGrupoFormState = useState(false);
  var showGrupoForm = showGrupoFormState[0];
  var setShowGrupoForm = showGrupoFormState[1];
  var grupoFormState = useState({ nombre: '', tipo: 'TEORIA', inscribible: true });
  var grupoForm = grupoFormState[0];
  var setGrupoForm = grupoFormState[1];

  // My user ID (for grupo membership checks)
  var meIdState = useState<number | null>(null);
  var meId = meIdState[0];
  var setMeId = meIdState[1];

  // Estudiantes
  var estudiantesListState = useState<Usuario[]>([]);
  var estudiantesList = estudiantesListState[0];
  var setEstudiantesList = estudiantesListState[1];
  var selectedEstudianteIdState = useState<number | ''>('');
  var selectedEstudianteId = selectedEstudianteIdState[0];
  var setSelectedEstudianteId = selectedEstudianteIdState[1];
  var csvFileState = useState<File | null>(null);
  var csvFile = csvFileState[0];
  var setCsvFile = csvFileState[1];
  var savingCsvState = useState(false);
  var savingCsv = savingCsvState[0];
  var setSavingCsv = savingCsvState[1];


  // Role check
  var isAdmin = user && user.role === 'ROLE_ADMIN';
  var isProfesor = user && user.role === 'ROLE_PROFESOR';
  var canManageContent = isAdmin || isProfesor;
  
  const role = normalizeRole(user?.role);
  const TABS = ALL_TABS.filter((t) => !t.roles || (role && t.roles.includes(role)));

  // ============================

  useEffect(function () {
    if (!isNew && id) {
      asignaturasApi.getById(Number(id))
        .then(function (r) { setAsignatura(r.data); setForm(r.data); })
        .catch(function () { setError('Asignatura no encontrada'); })
        .finally(function () { setLoading(false); });
    }
    // Fetch current user ID (for grupo membership checks)
    usuariosApi.me().then(function (r) { setMeId(r.data.id); }).catch(function () { });
    // Fetch degrees for the dropdown
    gradosApi.getAll().then(function (r) {
      setGradosList(r.data);
      if (isNew && r.data.length > 0) {
        update('gradoId', r.data[0].id);
      }
    }).catch(function () { });
  }, [id, isNew]);

  // Load tab data when switching
  useEffect(function () {
    if (!id || isNew) return;
    var numId = Number(id);
    
    if (tab === 'grupos') gruposApi.getByAsignatura(numId).then(function (r) { setGrupos(r.data); }).catch(function () { });
    if (tab === 'calificaciones') {
      // handled by EntregasPanel
    }
    if (tab === 'estudiantes' && isAdmin) {
      usuariosApi.getAll().then(function (r) {
        setEstudiantesList(r.data.filter(function(u: Usuario) { return u.role === 'ROLE_ESTUDIANTE'; }));
      }).catch(function() {});
    }
  }, [tab, id, isNew]);

  function update(field: string, value: any) { setForm(function (prev) { return Object.assign({}, prev, { [field]: value }); }); }

  function handleSubmitAsignatura(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    (isNew ? asignaturasApi.create(form) : asignaturasApi.update(Number(id), form))
      .then(function () { navigate('/asignaturas'); })
      .catch(function (err: any) { setError(err.response && err.response.data && err.response.data.message || 'Error al guardar'); })
      .finally(function () { setSaving(false); });
  }

  // ===== HELPERS =====
  function loadGrupos() { gruposApi.getByAsignatura(Number(id)).then(function (r) { setGrupos(r.data); }); }


  function handleCreateGrupo(e: FormEvent) {
    e.preventDefault();
    gruposApi.create(Object.assign({}, grupoForm, { asignaturaId: Number(id) }))
      .then(function () { setShowGrupoForm(false); setGrupoForm({ nombre: '', tipo: 'TEORIA', inscribible: true }); loadGrupos(); });
  }

  function handleAddEstudiante(e: FormEvent) {
    e.preventDefault();
    if (!selectedEstudianteId || !asignatura) return;
    asignaturasApi.addEstudiante(Number(id), Number(selectedEstudianteId))
      .then(function(res) {
        setAsignatura(res.data);
        setSelectedEstudianteId('');
      })
      .catch(function(err: any) { alert((err.response && err.response.data && err.response.data.message) || 'Error al añadir estudiante'); });
  }

  function handleRemoveEstudiante(estudianteId: number) {
    if (!confirm('¿Desmatricular estudiante?')) return;
    asignaturasApi.removeEstudiante(Number(id), estudianteId)
      .then(function(res) {
        setAsignatura(res.data);
      })
      .catch(function() { alert('Error al remover estudiante'); });
  }

  function handleImportCsv(e: FormEvent) {
    e.preventDefault();
    if (!csvFile || !asignatura) return;
    setSavingCsv(true);
    asignaturasApi.importEstudiantesCsv(Number(id), csvFile)
      .then(function (res) {
        setAsignatura(res.data);
        setCsvFile(null);
        alert('Estudiantes importados correctamente');
      })
      .catch(function (err: any) {
        alert((err.response && err.response.data && err.response.data.message) || 'Error al importar CSV');
      })
      .finally(function () {
        setSavingCsv(false);
      });
  }

  function handleAsignarProfesor(p: Usuario) {
    var currentAsignatura = asignatura;
    if (!currentAsignatura) return;
    var asignaturaId: number = currentAsignatura.id;
    setAsignandoProfesor(true);
    asignaturasApi.addProfesor(asignaturaId, p.id)
      .then(function () {
        setProfesorSearch('');
        setProfesorResults([]);
        asignaturasApi.getById(asignaturaId).then(function (r) { setAsignatura(r.data); });
      })
      .finally(function () { setAsignandoProfesor(false); });
  }

  function handleQuitarProfesor(p: Usuario) {
    var currentAsignatura = asignatura;
    if (!currentAsignatura) return;
    var asignaturaId: number = currentAsignatura.id;
    setAsignandoProfesor(true);
    asignaturasApi.removeProfesor(asignaturaId, p.id)
      .then(function () {
        setProfesorSearch('');
        setProfesorResults([]);
        asignaturasApi.getById(asignaturaId).then(function (r) { setAsignatura(r.data); });
      })
      .finally(function () { setAsignandoProfesor(false); });
  }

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
      <div className="mx-auto max-w-2xl px-4 py-8">
        <h2 className="mb-6 text-2xl font-bold text-navy-900 dark:text-white">Nueva asignatura</h2>
        {error && <div className="mb-4 rounded-lg bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-700 dark:text-red-400 border border-red-100 dark:border-red-900/50">{error}</div>}
        <form onSubmit={handleSubmitAsignatura} className="space-y-4 rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-lg border border-gray-100 dark:border-navy-900 transition-colors">
          <div>
            <label className="mb-1 block text-sm font-bold text-navy-900 dark:text-gray-300">Nombre</label>
            <input type="text" value={form.nombre || ''} onChange={function (e) { update('nombre', e.target.value); }} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-navy-900 dark:text-gray-300">Siglas</label>
            <input type="text" value={form.siglas || ''} onChange={function (e) { update('siglas', e.target.value); }} required maxLength={20} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-navy-900 dark:text-gray-300">Descripcion</label>
            <textarea value={form.descripcion || ''} onChange={function (e) { update('descripcion', e.target.value); }} rows={3} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-navy-900 dark:text-gray-300">URL</label>
            <input type="url" value={form.url || ''} onChange={function (e) { update('url', e.target.value); }} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-navy-900 dark:text-gray-300">Aula</label>
            <input type="text" value={form.aula || ''} onChange={function (e) { update('aula', e.target.value); }} placeholder="Ej: Aula 1.1, Laboratorio 2, etc." className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-navy-900 dark:text-gray-300">Grado</label>
            <select
              value={form.gradoId || ''}
              onChange={function (e) { update('gradoId', Number(e.target.value)); }}
              required
              className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all"
            >
              <option value="" disabled>Selecciona un grado</option>
              {gradosList.map(function (g) {
                return <option key={g.id} value={g.id}>{g.nombre} ({g.cursoAcademico})</option>;
              })}
            </select>
          </div>
          <div className="flex gap-3 pt-6">
            <button type="submit" disabled={saving} className="rounded-xl bg-sky-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 disabled:opacity-50 transition-all transform hover:-translate-y-0.5">{saving ? 'Guardando...' : 'Crear curso'}</button>
            <button type="button" onClick={function () { navigate('/asignaturas'); }} className="rounded-xl bg-gray-100 dark:bg-navy-900 px-6 py-2.5 text-sm font-bold text-navy-900 dark:text-white hover:bg-gray-200 dark:hover:bg-navy-800 transition-all">Cancelar</button>
          </div>
        </form>
      </div>
    );
  }

  // ===== VIRTUAL CLASSROOM VIEW =====
  return (
    <div>
      {/* Course header */}
      <div className="mb-6 rounded-2xl bg-gradient-to-r from-navy-900 to-navy-800 p-8 text-white shadow-xl relative overflow-hidden transition-all duration-300">
        <div className="absolute top-0 right-0 w-64 h-64 bg-sky-500 opacity-5 rounded-full -mr-20 -mt-20 blur-3xl pointer-events-none" />
        <h2 className="text-3xl font-bold font-heading">{asignatura ? asignatura.nombre : ''} <span className="text-sm font-bold text-sky-400 uppercase tracking-widest ml-2">[{asignatura?.siglas}]</span></h2>
        <p className="mt-2 text-sky-100/80 max-w-2xl font-medium">{asignatura && asignatura.descripcion ? asignatura.descripcion : 'Sin descripcion'}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <span className="flex items-center gap-1.5 rounded-full bg-white/10 backdrop-blur-sm px-4 py-1.5 text-xs font-bold border border-white/10 shadow-sm transition-all hover:bg-white/20">
            👥 {asignatura && asignatura.profesorIds ? asignatura.profesorIds.length : 0} profesores
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-white/10 backdrop-blur-sm px-4 py-1.5 text-xs font-bold border border-white/10 shadow-sm transition-all hover:bg-white/20">
            🎓 {asignatura && asignatura.estudianteIds ? asignatura.estudianteIds.length : 0} estudiantes
          </span>
          {/* Admin: asignar profesor */}
          {isAdmin && asignatura && (
            <div className="relative flex items-center gap-2">
              <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-1 border border-white/10 focus-within:border-sky-500 transition-all ml-4">
                <svg className="w-3.5 h-3.5 text-sky-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Asignar profesor..."
                  value={profesorSearch}
                  onChange={function (e) {
                    setProfesorSearch(e.target.value);
                    if (e.target.value.length > 2) {
                      usuariosApi.search(e.target.value).then(function (r) {
                        setProfesorResults(r.data.filter(function (u) { return u.role === 'ROLE_PROFESOR'; }));
                      });
                    } else {
                      setProfesorResults([]);
                    }
                  }}
                  className="bg-transparent border-none px-0 py-1 text-xs text-white placeholder-sky-200/50 focus:ring-0 w-40"
                />
              </div>
              {profesorResults.length > 0 && (
                <div className="absolute mt-8 z-10 w-64 rounded-lg bg-white shadow-lg border border-gray-200">
                  {profesorResults.map(function (p) {
                    const currentAsignatura = asignatura;
                    if (!currentAsignatura) return null;
                    const alreadyAssigned = currentAsignatura.profesorIds.includes(p.id);
                    return (
                      <div key={p.id} className="flex items-center justify-between px-3 py-2 border-b last:border-b-0">
                        <span className="text-xs text-navy-900">{p.nombre} {p.apellido}</span>
                        <div className="flex gap-1">
                          <button
                            disabled={alreadyAssigned || asignandoProfesor}
                            className={`ml-2 rounded bg-indigo-600 px-2 py-1 text-xs text-white hover:bg-indigo-700 disabled:bg-gray-300`}
                            onClick={function () { handleAsignarProfesor(p); }}
                          >{alreadyAssigned ? 'Asignado' : 'Asignar'}</button>
                          {alreadyAssigned && (
                            <button
                              disabled={asignandoProfesor}
                              className="ml-2 rounded bg-red-600 px-2 py-1 text-xs text-white hover:bg-red-700 disabled:bg-gray-300"
                              onClick={function () { handleQuitarProfesor(p); }}
                            >Quitar</button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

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

      {/* ===== INFO TAB ===== */}
      {tab === 'info' && isAdmin && (!asignatura || !asignatura.gradoId) && (
        <form onSubmit={handleSubmitAsignatura} className="space-y-4 rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-lg border border-gray-100 dark:border-navy-900 transition-colors">
          <h3 className="text-xl font-bold text-navy-900 dark:text-white mb-4">Editar asignatura</h3>
          <div>
            <label className="mb-1 block text-sm font-bold text-navy-900 dark:text-gray-300">Nombre</label>
            <input type="text" value={form.nombre || ''} onChange={function (e) { update('nombre', e.target.value); }} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-navy-900 dark:text-gray-300">Siglas</label>
            <input type="text" value={form.siglas || ''} onChange={function (e) { update('siglas', e.target.value); }} required maxLength={20} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-navy-900 dark:text-gray-300">Descripcion</label>
            <textarea value={form.descripcion || ''} onChange={function (e) { update('descripcion', e.target.value); }} rows={3} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-navy-900 dark:text-gray-300">URL</label>
            <input type="url" value={form.url || ''} onChange={function (e) { update('url', e.target.value); }} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-navy-900 dark:text-gray-300">Aula</label>
            <input type="text" value={form.aula || ''} onChange={function (e) { update('aula', e.target.value); }} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-navy-900 dark:text-gray-300">Grado</label>
            <select
              value={form.gradoId || ''}
              onChange={function (e) { update('gradoId', Number(e.target.value)); }}
              required
              className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all"
            >
              <option value="" disabled>Selecciona un grado</option>
              {gradosList.map(function (g) {
                return <option key={g.id} value={g.id}>{g.nombre} ({g.cursoAcademico})</option>;
              })}
            </select>
          </div>
          <button type="submit" disabled={saving} className="rounded-xl bg-sky-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 disabled:opacity-50 transition-all transform hover:-translate-y-0.5">{saving ? 'Guardando...' : 'Guardar cambios'}</button>
        </form>
      )}
      {tab === 'info' && (!isAdmin || (asignatura && asignatura.gradoId)) && (
        <div className="space-y-6 rounded-2xl bg-white dark:bg-navy-950 p-8 shadow-lg border border-gray-100 dark:border-navy-900 transition-colors">
          <div className="border-b border-gray-100 dark:border-navy-900 pb-4">
            <h3 className="text-xl font-bold text-navy-900 dark:text-white">Información de la asignatura</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Detalles técnicos y académicos</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <p className="text-sm text-navy-900 dark:text-gray-300 transition-colors"><strong>Nombre:</strong> {asignatura ? asignatura.nombre : ''}</p>
              <p className="text-sm text-navy-900 dark:text-gray-300 transition-colors"><strong>Siglas:</strong> {asignatura ? asignatura.siglas : ''}</p>
              <p className="text-sm text-navy-900 dark:text-gray-300 transition-colors leading-relaxed"><strong>Descripción:</strong> {asignatura && asignatura.descripcion ? asignatura.descripcion : 'Sin descripción'}</p>
              {asignatura && asignatura.aula && <p className="text-sm text-navy-900 dark:text-gray-300 transition-colors"><strong>Aula:</strong> {asignatura.aula}</p>}
            </div>
            <div className="space-y-4">
              {asignatura && asignatura.url && (
                <p className="text-sm text-navy-900 dark:text-gray-300 transition-colors">
                  <strong>URL:</strong> <a href={asignatura.url} target="_blank" rel="noopener noreferrer" className="text-sky-500 hover:text-sky-600 font-bold transition-colors">{asignatura.url}</a>
                </p>
              )}
              <p className="text-sm text-navy-900 dark:text-gray-300 transition-colors"><strong>Grado:</strong> {asignatura && asignatura.gradoNombre ? asignatura.gradoNombre : 'N/A'}</p>
              <p className="text-sm text-navy-900 dark:text-gray-300 transition-colors"><strong>Coordinador:</strong> {asignatura && asignatura.creadorNombre ? asignatura.creadorNombre : 'N/A'}</p>
              <div className="flex gap-4 pt-2">
                <div className="bg-sky-50 dark:bg-sky-900/10 px-3 py-2 rounded-xl border border-sky-100 dark:border-sky-900/20">
                  <p className="text-[10px] font-bold text-sky-600 dark:text-sky-400 uppercase tracking-widest">Profesores</p>
                  <p className="text-lg font-bold text-navy-900 dark:text-white">{asignatura && asignatura.profesorIds ? asignatura.profesorIds.length : 0}</p>
                </div>
                <div className="bg-navy-50 dark:bg-navy-900/50 px-3 py-2 rounded-xl border border-navy-100 dark:border-navy-900">
                  <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">Estudiantes</p>
                  <p className="text-lg font-bold text-navy-900 dark:text-white">{asignatura && asignatura.estudianteIds ? asignatura.estudianteIds.length : 0}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== ANUNCIOS TAB (módulo) ===== */}
      {tab === 'anuncios' && id && !isNew && (
        <AnunciosPanel
          asignaturaId={Number(id)}
          canManageContent={!!canManageContent}
          gradosList={gradosList}
          grupos={grupos}
        />
      )}

      {/* ===== MATERIALES TAB ===== */}
      {tab === 'materiales' && id && !isNew && (
        <CarpetasPanel asignaturaId={Number(id)} canManageContent={!!canManageContent} />
      )}

      {/* ===== HORARIOS TAB (módulo) ===== */}
      {tab === 'horarios' && id && !isNew && (
        <HorariosPanel
          asignaturaId={Number(id)}
          canManageContent={!!canManageContent}
          aula={asignatura?.aula}
          siglas={asignatura?.siglas}
        />
      )}

      {/* ===== TAREAS TAB (módulo) ===== */}
      {tab === 'tareas' && id && !isNew && (
        <TareasPanel asignaturaId={Number(id)} canManageContent={!!canManageContent} mode="tareas" />
      )}

      {/* ===== EVALUACIONES TAB ===== */}
      {tab === 'evaluaciones' && id && !isNew && (
        <TareasPanel asignaturaId={Number(id)} canManageContent={!!canManageContent} mode="evaluaciones" />
      )}

      {/* ===== SIMULACROS TAB ===== */}
      {tab === 'simulacros' && id && !isNew && (
        <TareasPanel asignaturaId={Number(id)} canManageContent={!!canManageContent} mode="simulacros" />
      )}

      {tab === 'foro' && id && !isNew && (
        <ForoPanel asignaturaId={Number(id)} />
      )}

      {/* ===== GRUPOS TAB ===== */}
      {tab === 'grupos' && (
        <div className="animate-in fade-in duration-300">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-xl font-bold text-navy-900 dark:text-white">Grupos de trabajo</h3>
            {canManageContent && (
              <button
                onClick={function () { setShowGrupoForm(!showGrupoForm); }}
                className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5"
              >
                {showGrupoForm ? 'Cancelar' : '+ Nuevo grupo'}
              </button>
            )}
          </div>
          {showGrupoForm && (
            <form onSubmit={handleCreateGrupo} className="mb-8 space-y-4 rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-lg border border-gray-100 dark:border-navy-900 transition-colors animate-in fade-in slide-in-from-top-4">
              <input type="text" value={grupoForm.nombre} onChange={function (e) { setGrupoForm(Object.assign({}, grupoForm, { nombre: e.target.value })); }} placeholder="Nombre del equipo o grupo..." required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1.5">Tipo de Grupo</label>
                  <select value={grupoForm.tipo} onChange={function (e) { setGrupoForm(Object.assign({}, grupoForm, { tipo: e.target.value })); }} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all">
                    <option value="TEORIA">Sesión de Teoría</option>
                    <option value="PRACTICA">Sesión de Prácticas</option>
                  </select>
                </div>
                <div className="flex items-center gap-3 pt-6 px-1">
                  <input
                    type="checkbox"
                    id="inscribible-check"
                    checked={grupoForm.inscribible}
                    onChange={function (e) { setGrupoForm(Object.assign({}, grupoForm, { inscribible: e.target.checked })); }}
                    className="rounded border-gray-300 text-sky-500 focus:ring-sky-500"
                  />
                  <label htmlFor="inscribible-check" className="text-sm font-bold text-navy-900 dark:text-gray-300">Permitir autoinscripción</label>
                </div>
              </div>
              <button type="submit" className="w-full md:w-auto rounded-xl bg-sky-500 px-8 py-2.5 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5">Crear grupo</button>
            </form>
          )}
          {grupos.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
              <div className="text-4xl mb-4 opacity-30">👥</div>
              <p className="text-gray-500 dark:text-gray-400 font-medium">No se han creado grupos para esta asignatura</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {grupos.map(function (g) {
                var isMember = meId !== null && g.miembroIds && g.miembroIds.indexOf(meId) !== -1;
                return (
                  <div key={g.id} className={'relative rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-sm border border-gray-100 dark:border-navy-900 transition-all hover:shadow-md ' + (isMember ? 'ring-2 ring-sky-500/20 border-sky-100 dark:border-navy-800' : '')}>
                    <div className="flex items-start justify-between mb-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                          <h4 className="font-bold text-navy-900 dark:text-white truncate" title={g.nombre}>{g.nombre}</h4>
                          <span className={'rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ' + (g.tipo === 'TEORIA' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400')}>{g.tipo === 'TEORIA' ? 'Teoría' : 'Práctica'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={'w-2 h-2 rounded-full ' + (g.inscribible ? 'bg-green-500' : 'bg-gray-300 dark:bg-navy-800')}></span>
                          <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">{g.inscribible ? 'Inscripción abierta' : 'Inscripción cerrada'}</p>
                        </div>
                      </div>
                      <div className="flex-shrink-0 flex items-center gap-1 bg-navy-50 dark:bg-navy-900 px-2.5 py-1.5 rounded-lg border border-navy-100 dark:border-navy-800">
                        <span className="text-xs font-bold text-navy-900 dark:text-white">{g.miembroIds ? g.miembroIds.length : 0}</span>
                        <svg className="w-3.5 h-3.5 text-sky-500" fill="currentColor" viewBox="0 0 20 20"><path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a7 7 0 00-7 7v1h11v-1a7 7 0 00-7-7z" /></svg>
                      </div>
                    </div>

                    <div className="mt-6 flex items-center justify-between gap-2 border-t border-gray-50 dark:border-navy-900/50 pt-4">
                      <div className="flex items-center gap-2">
                        {isMember && <span className="text-[10px] font-bold text-sky-600 dark:text-sky-400 uppercase tracking-widest flex items-center gap-1"><svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg> Mi equipo</span>}
                        {isEstudiante && g.inscribible && !isMember && (
                          <button onClick={function () { gruposApi.selfEnrol(g.id).then(loadGrupos).catch(function (err) { alert(err.response?.data?.message || 'Error al inscribirse'); }); }} className="rounded-xl bg-sky-500 px-4 py-1.5 text-[11px] font-bold text-white hover:bg-sky-600 transition-all">Unirme</button>
                        )}
                        {isEstudiante && isMember && (
                          <button onClick={function () { if(confirm('¿Abandonar este grupo?')) gruposApi.selfUnenrol(g.id).then(loadGrupos); }} className="text-[11px] font-bold text-red-500 hover:text-red-600 transition-colors">Abandonar</button>
                        )}
                      </div>
                      {canManageContent && (
                        <div className="flex gap-2">
                          <button onClick={function () { gruposApi.toggleInscribible(g.id).then(loadGrupos); }} className="p-1.5 rounded-lg text-gray-400 hover:text-sky-500 hover:bg-sky-50 dark:hover:bg-sky-900/10 transition-all border border-transparent hover:border-sky-100" title="Alternar inscripción">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>
                          </button>
                          <button onClick={function () { if(confirm('¿Eliminar este grupo?')) gruposApi.delete(g.id).then(loadGrupos); }} className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-all border border-transparent hover:border-red-100" title="Eliminar grupo">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===== CALIFICACIONES TAB ===== */}
      {tab === 'calificaciones' && id && !isNew && (
        <EntregasPanel asignaturaId={Number(id)} isEstudiante={!!isEstudiante} profesoresIds={asignatura?.profesorIds || []} />
      )}

      {/* ===== ASISTENCIA TAB ===== */}
      {tab === 'asistencia' && id && !isNew && (
        <AsistenciaPanel
          asignaturaId={Number(id)}
          canManageContent={!!canManageContent}
          isEstudiante={!!isEstudiante}
          meId={meId}
          estudianteIds={asignatura && asignatura.estudianteIds ? asignatura.estudianteIds : []}
        />
      )}

      {/* ===== PROGRESO TAB (módulo) ===== */}
      {tab === 'progreso' && id && !isNew &&  (
        <ProgresoPanel asignaturaId={Number(id)} />
      )}

      {/* ===== RUBRICAS TAB ===== */}
      {tab === 'rubricas' && id && !isNew && (
        <RubricasPanel asignaturaId={Number(id)} canManageContent={!!canManageContent} />
      )}

      {/* ===== ESTUDIANTES TAB ===== */}
      {tab === 'estudiantes' && isAdmin && (
        <div className="animate-in fade-in duration-300 space-y-8">
          <div className="mb-6">
            <h3 className="text-xl font-bold text-navy-900 dark:text-white">Gestión de Matriculación</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium">Control de acceso y listado de alumnos inscritos</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <form onSubmit={handleAddEstudiante} className="rounded-2xl bg-white dark:bg-navy-950 p-8 shadow-lg border border-gray-100 dark:border-navy-900 flex flex-col gap-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-900/20 flex items-center justify-center text-sky-500">👤</div>
                <h4 className="font-bold text-navy-900 dark:text-white">Añadir Individualmente</h4>
              </div>
              <div className="flex-1">
                <label className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">Seleccionar Estudiante</label>
                <select
                  value={selectedEstudianteId}
                  onChange={function (e) { setSelectedEstudianteId(Number(e.target.value)); }}
                  required
                  className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-sm text-navy-900 dark:text-white focus:border-sky-500 transition-all font-bold"
                >
                  <option value="" disabled>Buscar alumno disponible...</option>
                  {estudiantesList.filter(function(e) { return !(asignatura && asignatura.estudianteIds && asignatura.estudianteIds.indexOf(e.id) !== -1); }).map(function(est) {
                    return <option key={est.id} value={est.id}>{est.nombre} {est.apellido} ({est.email})</option>;
                  })}
                </select>
              </div>
              <button type="submit" className="w-full rounded-xl bg-sky-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5">Confirmar Matrícula</button>
            </form>

            <form onSubmit={handleImportCsv} className="rounded-2xl bg-white dark:bg-navy-950 p-8 shadow-lg border border-gray-100 dark:border-navy-900 flex flex-col gap-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-900/20 flex items-center justify-center text-teal-500">📄</div>
                <h4 className="font-bold text-navy-900 dark:text-white">Importación Masiva (CSV)</h4>
              </div>
              <p className="text-xs text-gray-500 font-medium leading-relaxed">Sube un archivo .csv donde la primera columna contenga el <strong>email</strong> de los estudiantes a matricular.</p>
              <div className="relative group">
                <input 
                  type="file" 
                  accept=".csv"
                  onChange={function(e) { if(e.target.files) setCsvFile(e.target.files[0]); }} 
                  required
                  className="w-full text-[10px] text-gray-500 font-bold file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[10px] file:font-black file:uppercase file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100 dark:file:bg-navy-900 dark:file:text-sky-400 group-hover:scale-[1.01] transition-all" 
                />
              </div>
              <button type="submit" disabled={savingCsv} className="w-full rounded-xl bg-teal-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-teal-500/20 hover:bg-teal-600 disabled:opacity-50 transition-all transform hover:-translate-y-0.5">{savingCsv ? 'Procesando archivo...' : 'Ejecutar Importación'}</button>
            </form>
          </div>

          <div className="rounded-2xl bg-white dark:bg-navy-950 shadow-lg border border-gray-100 dark:border-navy-900 overflow-hidden transition-colors">
            <div className="p-6 border-b border-gray-100 dark:border-navy-900 flex items-center justify-between bg-navy-50/30 dark:bg-navy-900/30">
              <h4 className="text-sm font-bold text-navy-900 dark:text-white uppercase tracking-widest">Estudiantes Matriculados</h4>
              <span className="bg-sky-500 text-white text-[10px] font-black px-3 py-1 rounded-full">{asignatura?.estudianteIds?.length || 0} ALUMNOS</span>
            </div>
            
            {(!asignatura || !asignatura.estudianteIds || asignatura.estudianteIds.length === 0) ? (
              <div className="p-12 text-center italic text-gray-400 font-medium">No se han encontrado estudiantes matriculados en esta sección</div>
            ) : (
              <ul className="divide-y divide-gray-100 dark:divide-navy-900">
                {asignatura.estudianteIds.map(function(estId) {
                  var estData = estudiantesList.find(function(u) { return u.id === estId; });
                  return (
                    <li key={estId} className="px-6 py-4 flex items-center justify-between hover:bg-sky-50/20 dark:hover:bg-sky-900/10 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-navy-100 dark:bg-navy-900 flex items-center justify-center font-bold text-navy-500 dark:text-navy-400 border-2 border-white dark:border-navy-950 shadow-sm">
                          {estData ? estData.nombre[0] + (estData.apellido ? estData.apellido[0] : '') : '?'}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-navy-900 dark:text-white uppercase tracking-tight">{estData ? estData.nombre + ' ' + (estData.apellido || '') : 'ID Alumno: ' + estId}</p>
                          {estData && <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">{estData.email}</p>}
                        </div>
                      </div>
                      <button onClick={function() { if(confirm('¿Deseas desmatricular a este estudiante?')) handleRemoveEstudiante(estId); }} className="text-[10px] font-black text-gray-400 hover:text-red-500 uppercase tracking-widest transition-colors border border-gray-200 dark:border-navy-800 rounded-lg px-3 py-1.5 hover:border-red-200">Baja</button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* ===== LOGROS TAB (módulo) ===== */}
      {tab === 'logros' && id && !isNew && (
        <LogrosPanel asignaturaId={Number(id)} isAdmin={!!isAdmin} />
      )}

      {/* ====== TUTORÍAS TAB (módulo) ===== */}
      {tab === 'tutorias' && id && !isNew && (
        <TutoriasPanel asignaturaId={Number(id)} canManageContent={!!canManageContent} />
      )}

    </div>
  );
}
