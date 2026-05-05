import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  asignaturasApi,
  anunciosApi,
  materialesApi,
  tareasApi,
  entregasApi,
  foroApi,
  valoracionesApi,
  gruposApi,
  carpetasApi,
  clasesApi,
  usuariosApi,
  asistenciaApi,
  progresoApi,
  rubricasApi,
  gradosApi,
  archivosApi,
  logrosApi,
  tutoriasApi,
} from '../api/endpoints';
import { EvaluationConfigPanel } from '../components/tareas/EvaluationConfigPanel';
import type { Asignatura, Anuncio, Material, Tarea, Entrega, ForoTema, ForoRespuesta, Valoracion, Grupo, Carpeta, Clase, AsistenciaRecord, Progreso, Rubrica, CriterioRubrica, Grado, Logro, HorarioTutoria, CreateHorarioTutoria, SolicitudTutoria, Usuario } from '../types';

type Tab = 'info' | 'anuncios' | 'materiales' | 'horarios' | 'tareas' | 'evaluaciones' | 'simulacros' | 'foro' | 'grupos' | 'calificaciones' | 'asistencia' | 'progreso' | 'rubricas' | 'logros' | 'tutorias' | 'estudiantes';

var ALL_TABS: { key: Tab; label: string; icon: string; roles: string[] | null }[] = [
  { key: 'info', label: 'Informacion', icon: 'i', roles: null },
  { key: 'anuncios', label: 'Anuncios', icon: '!', roles: null },
  { key: 'materiales', label: 'Materiales', icon: '#', roles: null },
  { key: 'horarios', label: 'Horarios', icon: 'H', roles: null },
  { key: 'tareas', label: 'Tareas', icon: 'T', roles: null },
  { key: 'evaluaciones', label: 'Evaluaciones', icon: 'E', roles: null },
  { key: 'simulacros', label: 'Simulacros', icon: 'S', roles: null },
  { key: 'foro', label: 'Foro', icon: 'F', roles: null },
  { key: 'grupos', label: 'Grupos', icon: 'G', roles: null },
  { key: 'calificaciones', label: 'Calificaciones', icon: 'C', roles: null },
  { key: 'asistencia', label: 'Asistencia', icon: 'A', roles: null },
  { key: 'progreso', label: 'Progreso', icon: 'P', roles: null },
  { key: 'rubricas', label: 'Rubricas', icon: 'R', roles: null },
  { key: 'logros', label: 'Logros', icon: '🏆', roles: null },
  { key: 'tutorias', label: 'Tutorías', icon: '📅', roles: null },
  { key: 'estudiantes', label: 'Estudiantes', icon: 'U', roles: ['ROLE_ADMIN'] },
];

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

  // Anuncios
  var anunciosState = useState<Anuncio[]>([]);
  var anuncios = anunciosState[0];
  var setAnuncios = anunciosState[1];
  var showAnuncioFormState = useState(false);
  var showAnuncioForm = showAnuncioFormState[0];
  var setShowAnuncioForm = showAnuncioFormState[1];
  var anuncioFormState = useState({
    titulo: '',
    contenido: '',
    importante: false,
    tipoDestino: 'asignatura', // 'general' | 'grado' | 'asignatura' | 'grupo'
    gradoId: '',
    grupoId: '',
    esGeneral: false
  });
  var anuncioForm = anuncioFormState[0];
  var setAnuncioForm = anuncioFormState[1];

  // Materiales
  var materialesState = useState<Material[]>([]);
  var materiales = materialesState[0];
  var setMateriales = materialesState[1];
  var showMaterialFormState = useState(false);
  var showMaterialForm = showMaterialFormState[0];
  var setShowMaterialForm = showMaterialFormState[1];
  var materialFormState = useState({ titulo: '', descripcion: '', urlRecurso: '', tipo: 'DOCUMENTO' });
  var materialForm = materialFormState[0];
  var setMaterialForm = materialFormState[1];

  // Tareas
  var tareasState = useState<Tarea[]>([]);
  var tareas = tareasState[0];
  var setTareas = tareasState[1];
  var showTareaFormState = useState(false);
  var showTareaForm = showTareaFormState[0];
  var setShowTareaForm = showTareaFormState[1];
  var tareaFormState = useState({
    titulo: '',
    descripcion: '',
    fechaEntrega: '',
    puntuacionMaxima: 10,
    tipoTarea: 'TAREA',
    evaluationConfig: {
      totalQuestions: 10,
      useQuestionBank: false,
      randomMode: false,
      bankConfigs: []
    } as import('../types/questions').EvaluationConfig
  });
  var tareaForm = tareaFormState[0];
  var setTareaForm = tareaFormState[1];

  // Entregas for selected tarea
  var selectedTareaState = useState<Tarea | null>(null);
  var selectedTarea = selectedTareaState[0];
  var setSelectedTarea = selectedTareaState[1];
  var entregasState = useState<Entrega[]>([]);
  var entregas = entregasState[0];
  var setEntregas = entregasState[1];
  var entregaFormState = useState({ contenido: '', urlAdjunto: '' });
  var entregaForm = entregaFormState[0];
  var setEntregaForm = entregaFormState[1];
  var showEntregaFormState = useState(false);
  var showEntregaForm = showEntregaFormState[0];
  var setShowEntregaForm = showEntregaFormState[1];
  var selectedFileState = useState<File | null>(null);
  var selectedFile = selectedFileState[0];
  var setSelectedFile = selectedFileState[1];

  // Foro
  var temasState = useState<ForoTema[]>([]);
  var temas = temasState[0];
  var setTemas = temasState[1];
  var showTemaFormState = useState(false);
  var showTemaForm = showTemaFormState[0];
  var setShowTemaForm = showTemaFormState[1];
  var temaFormState = useState({ titulo: '', contenido: '' });
  var temaForm = temaFormState[0];
  var setTemaForm = temaFormState[1];
  var selectedTemaState = useState<ForoTema | null>(null);
  var selectedTema = selectedTemaState[0];
  var setSelectedTema = selectedTemaState[1];
  var respuestaFormState = useState('');
  var respuestaForm = respuestaFormState[0];
  var setRespuestaForm = respuestaFormState[1];

  // Calificaciones
  var misEntregasState = useState<Entrega[]>([]);
  var misEntregas = misEntregasState[0];
  var setMisEntregas = misEntregasState[1];
  var valoracionesState = useState<Valoracion[]>([]);
  var valoraciones = valoracionesState[0];
  var setValoraciones = valoracionesState[1];

  // Valoracion form (for students)
  var showValFormState = useState(false);
  var showValForm = showValFormState[0];
  var setShowValForm = showValFormState[1];
  var valFormState = useState({ puntuacion: 5, comentario: '', puntosMejora: '', profesorId: 0 });
  var valForm = valFormState[0];
  var setValForm = valFormState[1];
  var valErrorState = useState('');
  var valError = valErrorState[0];
  var setValError = valErrorState[1];
  var valSavingState = useState(false);
  var valSaving = valSavingState[0];
  var setValSaving = valSavingState[1];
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

  // Horarios (clases de esta asignatura)
  var clasesState = useState<Clase[]>([]);
  var clases = clasesState[0];
  var setClases = clasesState[1];

  // My user ID (for grupo membership checks)
  var meIdState = useState<number | null>(null);
  var meId = meIdState[0];
  var setMeId = meIdState[1];

  // Carpetas
  var carpetasState = useState<Carpeta[]>([]);
  var carpetas = carpetasState[0];
  var setCarpetas = carpetasState[1];
  var showCarpetaFormState = useState(false);
  var showCarpetaForm = showCarpetaFormState[0];
  var setShowCarpetaForm = showCarpetaFormState[1];
  var carpetaFormState = useState({ nombre: '' });
  var carpetaForm = carpetaFormState[0];
  var setCarpetaForm = carpetaFormState[1];

  // Asistencia
  var asistenciaState = useState<AsistenciaRecord[]>([]);
  var asistenciaList = asistenciaState[0];
  var setAsistenciaList = asistenciaState[1];
  var asistenciaFechaState = useState(new Date().toISOString().split('T')[0]);
  var asistenciaFecha = asistenciaFechaState[0];
  var setAsistenciaFecha = asistenciaFechaState[1];

  // Progreso
  var progresoState = useState<Progreso | null>(null);
  var progreso = progresoState[0];
  var setProgreso = progresoState[1];

  // Rubricas
  var rubricasState = useState<Rubrica[]>([]);
  var rubricasList = rubricasState[0];
  var setRubricasList = rubricasState[1];
  var showRubricaFormState = useState(false);
  var showRubricaForm = showRubricaFormState[0];
  var setShowRubricaForm = showRubricaFormState[1];
  var rubricaFormState = useState({ nombre: '', descripcion: '', tareaId: 0, criterios: [] as CriterioRubrica[] });
  var rubricaForm = rubricaFormState[0];
  var setRubricaForm = rubricaFormState[1];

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

  // Logros
  var logrosState = useState<Logro[]>([]);
  var logros = logrosState[0];
  var setLogros = logrosState[1];
  var showLogroFormState = useState(false);
  var showLogroForm = showLogroFormState[0];
  var setShowLogroForm = showLogroFormState[1];
  var logroFormState = useState({ codigo: '', nombre: '', descripcion: '', icono: '🏆', categoria: 'ACADEMICO', valorObjetivo: 1 });
  var logroForm = logroFormState[0];
  var setLogroForm = logroFormState[1];

  // Tutorías
  var horariosState = useState<HorarioTutoria[]>([]);
  var horariosTutoria = horariosState[0];
  var setHorariosTutoria = horariosState[1];
  var solicitudesState = useState<SolicitudTutoria[]>([]);
  var solicitudesTutoria = solicitudesState[0];
  var setSolicitudesTutoria = solicitudesState[1];
  var showHorarioFormState = useState(false);
  var showHorarioForm = showHorarioFormState[0];
  var setShowHorarioForm = showHorarioFormState[1];
  var horarioFormState = useState<Partial<CreateHorarioTutoria>>({
    titulo: '',
    diasSemana: ['MONDAY'],
    horaInicio: '09:00',
    horaFin: '10:00',
    fechaInicio: new Date().toISOString().split('T')[0],
    fechaFin: '',
    duracionMaximaMinutos: undefined,
  });
  var horarioForm = horarioFormState[0];
  var setHorarioForm = horarioFormState[1];
  // For student booking
  var selectedHorarioState = useState<HorarioTutoria | null>(null);
  var selectedHorario = selectedHorarioState[0];
  var setSelectedHorario = selectedHorarioState[1];
  var showSolicitudFormState = useState(false);
  var showSolicitudForm = showSolicitudFormState[0];
  var setShowSolicitudForm = showSolicitudFormState[1];
  var solicitudFormState = useState({ fecha: '', horaInicio: '', horaFin: '' });
  var solicitudForm = solicitudFormState[0];
  var setSolicitudForm = solicitudFormState[1];
  var tutoriaErrorState = useState('');
  var tutoriaError = tutoriaErrorState[0];
  var setTutoriaError = tutoriaErrorState[1];


  // Role check
  var isAdmin = user && user.role === 'ROLE_ADMIN';
  var isProfesor = user && user.role === 'ROLE_PROFESOR';
  var canManageContent = isAdmin || isProfesor;

  // Filter tabs by role
  var TABS = ALL_TABS.filter(function (t) {
    if (!t.roles) return true;
    return user && t.roles.indexOf(user.role) !== -1;
  });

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
    if (tab === 'anuncios') anunciosApi.getByAsignatura(numId).then(function (r) { setAnuncios(r.data); }).catch(function () { });
    if (tab === 'materiales') {
      materialesApi.getByAsignatura(numId).then(function (r) { setMateriales(r.data); }).catch(function () { });
      carpetasApi.getByAsignatura(numId).then(function (r) { setCarpetas(r.data); }).catch(function () { });
    }
    if (tab === 'tareas') tareasApi.getByAsignatura(numId).then(function (r) { setTareas(r.data); }).catch(function () { });
    if (tab === 'evaluaciones') tareasApi.getByAsignatura(numId).then(function (r) { setTareas(r.data); }).catch(function () { });
    if (tab === 'simulacros') tareasApi.getByAsignatura(numId).then(function (r) { setTareas(r.data); }).catch(function () { });
    if (tab === 'horarios') loadClases();
    if (tab === 'foro') foroApi.getTemasByAsignatura(numId).then(function (r) { setTemas(r.data); }).catch(function () { });
    if (tab === 'grupos') gruposApi.getByAsignatura(numId).then(function (r) { setGrupos(r.data); }).catch(function () { });
    if (tab === 'calificaciones') {
      entregasApi.getMisEntregas().then(function (r) { setMisEntregas(r.data); }).catch(function () { });
      valoracionesApi.getByAsignatura(numId).then(function (r) { setValoraciones(r.data); }).catch(function () { });
    }
    if (tab === 'asistencia') {
      asistenciaApi.getByAsignatura(numId).then(function (r) { setAsistenciaList(r.data); }).catch(function () { });
    }
    if (tab === 'progreso') {
      progresoApi.getByAsignatura(numId).then(function (r) { setProgreso(r.data); }).catch(function () { });
    }
    if (tab === 'rubricas') {
      tareasApi.getByAsignatura(numId).then(function (r) { setTareas(r.data); }).catch(function () { });
      loadRubricas(numId);
    }
    if (tab === 'logros') {
      logrosApi.getByAsignatura(numId).then(function (r) { setLogros(r.data); }).catch(function () { });
    }
    if (tab === 'estudiantes' && isAdmin) {
      usuariosApi.getAll().then(function (r) {
        setEstudiantesList(r.data.filter(function (u: Usuario) { return u.role === 'ROLE_ESTUDIANTE'; }));
      }).catch(function () { });
    }
    if (tab === 'tutorias') {
      tutoriasApi.getHorariosByAsignatura(numId).then(function (r) { setHorariosTutoria(r.data); }).catch(function () { });
      if (canManageContent) {
        tutoriasApi.getSolicitudesByAsignatura(numId).then(function (r) { setSolicitudesTutoria(r.data); }).catch(function () { });
      } else {
        tutoriasApi.getMisSolicitudes().then(function (r) {
          setSolicitudesTutoria(r.data.filter(function (s) { return s.asignaturaId === numId; }));
        }).catch(function () { });
      }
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
  function loadAnuncios() { anunciosApi.getByAsignatura(Number(id)).then(function (r) { setAnuncios(r.data); }); }
  function loadMateriales() { materialesApi.getByAsignatura(Number(id)).then(function (r) { setMateriales(r.data); }); }
  function loadTareas() { tareasApi.getByAsignatura(Number(id)).then(function (r) { setTareas(r.data); }); }
  function loadTemas() { foroApi.getTemasByAsignatura(Number(id)).then(function (r) { setTemas(r.data); }); }
  function loadGrupos() { gruposApi.getByAsignatura(Number(id)).then(function (r) { setGrupos(r.data); }); }
  function loadCarpetas() { carpetasApi.getByAsignatura(Number(id)).then(function (r) { setCarpetas(r.data); }); }
  function loadClases() { clasesApi.getAll().then(function (r) { setClases(r.data.filter(function (c) { return c.asignaturaId === Number(id); })); }); }
  function loadHorariosTutoria() { tutoriasApi.getHorariosByAsignatura(Number(id)).then(function (r) { setHorariosTutoria(r.data); }).catch(function () { }); }
  function loadSolicitudesTutoria() {
    var numId = Number(id);
    if (canManageContent) {
      tutoriasApi.getSolicitudesByAsignatura(numId).then(function (r) { setSolicitudesTutoria(r.data); }).catch(function () { });
    } else {
      tutoriasApi.getMisSolicitudes().then(function (r) {
        setSolicitudesTutoria(r.data.filter(function (s) { return s.asignaturaId === numId; }));
      }).catch(function () { });
    }
  }
  function loadAsistencia() { asistenciaApi.getByAsignatura(Number(id)).then(function (r) { setAsistenciaList(r.data); }).catch(function () { }); }
  function loadRubricas(asigId: number) {
    tareasApi.getByAsignatura(asigId).then(function (res) {
      var allRubricas: Rubrica[] = [];
      var promises = res.data.map(function (t) {
        return rubricasApi.getByTarea(t.id).then(function (rr) {
          if (rr.data) allRubricas.push(rr.data);
        }).catch(function () { });
      });
      Promise.all(promises).then(function () { setRubricasList(allRubricas); });
    }).catch(function () { });
  }

  function handleRegistrarAsistencia(estudianteId: number, estado: string) {
    asistenciaApi.registrar({ estudianteId: estudianteId, asignaturaId: Number(id), fecha: asistenciaFecha, estado: estado, observacion: '' })
      .then(function () { loadAsistencia(); })
      .catch(function () { });
  }

  function handleCreateRubrica(e: FormEvent) {
    e.preventDefault();
    rubricasApi.crear(Object.assign({}, rubricaForm, { criterios: rubricaForm.criterios.map(function (c, i) { return Object.assign({}, c, { orden: i + 1 }); }) }))
      .then(function () { setShowRubricaForm(false); setRubricaForm({ nombre: '', descripcion: '', tareaId: 0, criterios: [] }); loadRubricas(Number(id)); });
  }

  function addCriterio() {
    setRubricaForm(Object.assign({}, rubricaForm, { criterios: rubricaForm.criterios.concat([{ nombre: '', descripcion: '', puntuacionMaxima: 10, nivelExcelente: '', nivelBueno: '', nivelSuficiente: '', nivelInsuficiente: '' }]) }));
  }

  function updateCriterio(index: number, field: string, value: any) {
    var newCriterios = rubricaForm.criterios.map(function (c, i) {
      if (i === index) return Object.assign({}, c, { [field]: value });
      return c;
    });
    setRubricaForm(Object.assign({}, rubricaForm, { criterios: newCriterios }));
  }

  function removeCriterio(index: number) {
    setRubricaForm(Object.assign({}, rubricaForm, { criterios: rubricaForm.criterios.filter(function (_, i) { return i !== index; }) }));
  }

  function handleCreateAnuncio(e: FormEvent) {
    e.preventDefault();
    let payload: any = {
      titulo: anuncioForm.titulo,
      contenido: anuncioForm.contenido,
      importante: anuncioForm.importante
    };
    if (anuncioForm.tipoDestino === 'general') {
      payload.esGeneral = true;
    } else if (anuncioForm.tipoDestino === 'grado') {
      payload.gradoId = anuncioForm.gradoId ? Number(anuncioForm.gradoId) : undefined;
    } else if (anuncioForm.tipoDestino === 'grupo') {
      payload.grupoId = anuncioForm.grupoId ? Number(anuncioForm.grupoId) : undefined;
    } else {
      payload.asignaturaId = Number(id);
    }
    anunciosApi.create(payload)
      .then(function () {
        setShowAnuncioForm(false);
        setAnuncioForm({ titulo: '', contenido: '', importante: false, tipoDestino: 'asignatura', gradoId: '', grupoId: '', esGeneral: false });
        loadAnuncios();
      });
  }

  function handleCreateMaterial(e: FormEvent) {
    e.preventDefault();
    materialesApi.create(Object.assign({}, materialForm, { asignaturaId: Number(id) }))
      .then(function () { setShowMaterialForm(false); setMaterialForm({ titulo: '', descripcion: '', urlRecurso: '', tipo: 'DOCUMENTO' }); loadMateriales(); });
  }

  function handleCreateTarea(e: FormEvent) {
    e.preventDefault();
    tareasApi.create(Object.assign({}, tareaForm, { asignaturaId: Number(id) }))
      .then(function () {
        setShowTareaForm(false);
        setTareaForm({
          titulo: '',
          descripcion: '',
          fechaEntrega: '',
          puntuacionMaxima: 10,
          tipoTarea: 'TAREA',
          evaluationConfig: { totalQuestions: 10, useQuestionBank: false, randomMode: false, bankConfigs: [] } as import('../types/questions').EvaluationConfig
        });
        loadTareas();
      });
  }

  function handleSelectTarea(t: Tarea) {
    setSelectedTarea(t);
    entregasApi.getByTarea(t.id).then(function (res) { setEntregas(res.data); });
  }

  function handleSubmitEntrega(e: FormEvent) {
    e.preventDefault();
    const currentTarea = selectedTarea;
    if (!currentTarea) return;

    var promise = selectedFile
      ? archivosApi.upload(selectedFile).then(function (res) { return res.data.url; })
      : Promise.resolve(entregaForm.urlAdjunto);

    promise.then(function (finalUrl) {
      entregasApi.submit(Object.assign({}, entregaForm, { tareaId: currentTarea.id, urlAdjunto: finalUrl }))
        .then(function () {
          setShowEntregaForm(false);
          setEntregaForm({ contenido: '', urlAdjunto: '' });
          setSelectedFile(null);
          handleSelectTarea(currentTarea);
        });
    }).catch(function () {
      alert('Error al subir el archivo o enviar la entrega');
    });
  }

  function handleCalificar(entregaId: number) {
    var cal = prompt('Calificacion (0-10):');
    if (!cal) return;
    const currentTarea = selectedTarea;
    var comentario = prompt('Comentario (opcional):') || '';
    entregasApi.calificar(entregaId, Number(cal), comentario)
      .then(function () { if (currentTarea) handleSelectTarea(currentTarea); });
  }

  function handleCreateTema(e: FormEvent) {
    e.preventDefault();
    foroApi.createTema(Object.assign({}, temaForm, { asignaturaId: Number(id) }))
      .then(function () { setShowTemaForm(false); setTemaForm({ titulo: '', contenido: '' }); loadTemas(); });
  }

  function handleSelectTema(t: ForoTema) {
    foroApi.getTemaById(t.id).then(function (res) { setSelectedTema(res.data); });
  }

  function handleCreateRespuesta(e: FormEvent) {
    e.preventDefault();
    const currentTema = selectedTema;
    if (!currentTema) return;
    foroApi.createRespuesta({ contenido: respuestaForm, temaId: currentTema.id })
      .then(function () { setRespuestaForm(''); handleSelectTema(currentTema); });
  }

  function handleCreateGrupo(e: FormEvent) {
    e.preventDefault();
    gruposApi.create(Object.assign({}, grupoForm, { asignaturaId: Number(id) }))
      .then(function () { setShowGrupoForm(false); setGrupoForm({ nombre: '', tipo: 'TEORIA', inscribible: true }); loadGrupos(); });
  }

  function handleCreateCarpeta(e: FormEvent) {
    e.preventDefault();
    carpetasApi.create(Object.assign({}, carpetaForm, { asignaturaId: Number(id) }))
      .then(function () { setShowCarpetaForm(false); setCarpetaForm({ nombre: '' }); loadCarpetas(); loadMateriales(); });
  }

  function handleCreateLogro(e: FormEvent) {
    e.preventDefault();
    logrosApi.crear(Object.assign({}, logroForm, { asignaturaId: Number(id) })).then(function () {
      setShowLogroForm(false);
      setLogroForm({ codigo: '', nombre: '', descripcion: '', icono: '🏆', categoria: 'ACADEMICO', valorObjetivo: 1 });
      logrosApi.getByAsignatura(Number(id)).then(function (r) { setLogros(r.data); });
    });
  }

  function loadValoraciones() { valoracionesApi.getByAsignatura(Number(id)).then(function (r) { setValoraciones(r.data); }); }

  function handleAddEstudiante(e: FormEvent) {
    e.preventDefault();
    if (!selectedEstudianteId || !asignatura) return;
    asignaturasApi.addEstudiante(Number(id), Number(selectedEstudianteId))
      .then(function (res) {
        setAsignatura(res.data);
        setSelectedEstudianteId('');
      })
      .catch(function (err: any) { alert((err.response && err.response.data && err.response.data.message) || 'Error al añadir estudiante'); });
  }

  function handleRemoveEstudiante(estudianteId: number) {
    if (!confirm('¿Desmatricular estudiante?')) return;
    asignaturasApi.removeEstudiante(Number(id), estudianteId)
      .then(function (res) {
        setAsignatura(res.data);
      })
      .catch(function () { alert('Error al remover estudiante'); });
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

  function handleCreateValoracion(e: FormEvent) {
    e.preventDefault();
    setValSaving(true);
    setValError('');
    valoracionesApi.create({
      puntuacion: valForm.puntuacion,
      comentario: valForm.comentario,
      puntosMejora: valForm.puntosMejora,
      profesorId: valForm.profesorId,
      asignaturaId: Number(id),
    })
      .then(function () { setShowValForm(false); setValForm({ puntuacion: 5, comentario: '', puntosMejora: '', profesorId: 0 }); setValError(''); loadValoraciones(); })
      .catch(function (err: any) { var msg = (err.response && err.response.data && err.response.data.message) || 'Error al enviar valoracion'; setValError(msg); })
      .finally(function () { setValSaving(false); });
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

  // Helper to render stars
  function renderStars(n: number) {
    var stars = [];
    for (var i = 0; i < 5; i++) {
      stars.push(i < n ? '*' : '-');
    }
    return stars.join('');
  }

  function getMaterialIcon(tipo: string) {
    if (tipo === 'DOCUMENTO') return '[DOC]';
    if (tipo === 'VIDEO') return '[VID]';
    if (tipo === 'ENLACE') return '[URL]';
    if (tipo === 'PRESENTACION') return '[PPT]';
    if (tipo === 'EJERCICIO') return '[EJ]';
    return '[FILE]';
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
              onClick={function () { setTab(t.key); setSelectedTarea(null); setSelectedTema(null); }}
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

          {/* Equipo Docente section */}
          <div className="mt-8 pt-6 border-t border-gray-100 dark:border-navy-900">
            <h4 className="text-md font-bold text-navy-900 dark:text-white mb-4 flex items-center gap-2">
              <span className="text-sky-500">📧</span> Equipo Docente
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {asignatura?.profesoresDetalle && asignatura.profesoresDetalle.length > 0 ? (
                asignatura.profesoresDetalle.map(function(profesor) {
                  return (
                    <div key={profesor.id} className="flex items-center p-4 bg-gray-50 dark:bg-navy-900/50 rounded-xl border border-gray-100 dark:border-navy-800 hover:border-sky-200 dark:hover:border-sky-900/50 transition-colors group">
                      <div className="h-10 w-10 rounded-full bg-sky-100 dark:bg-sky-900/30 flex items-center justify-center text-sky-600 dark:text-sky-400 font-bold text-sm">
                        {profesor.nombre.charAt(0)}{profesor.apellido.charAt(0)}
                      </div>
                      <div className="ml-3 overflow-hidden">
                        <p className="text-sm font-semibold text-navy-900 dark:text-white truncate">
                          {profesor.nombre} {profesor.apellido}
                        </p>
                        <a 
                          href={'mailto:' + profesor.email} 
                          className="text-xs text-sky-600 dark:text-sky-400 hover:text-sky-800 dark:hover:text-sky-300 flex items-center gap-1 transition-colors"
                        >
                          {profesor.email}
                          <span className="opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                        </a>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-sm text-gray-400 dark:text-gray-500 italic">No hay profesores asignados</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===== ANUNCIOS TAB ===== */}
      {tab === 'anuncios' && (
        <div>
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-xl font-bold text-navy-900 dark:text-white">Anuncios de la asignatura</h3>
            {canManageContent && (
              <button
                onClick={function () { setShowAnuncioForm(!showAnuncioForm); }}
                className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5"
              >
                {showAnuncioForm ? 'Cancelar' : '+ Nuevo anuncio'}
              </button>
            )}
          </div>
          {showAnuncioForm && (
            <form onSubmit={handleCreateAnuncio} className="mb-8 space-y-4 rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-lg border border-gray-100 dark:border-navy-900 transition-colors">
              <input type="text" value={anuncioForm.titulo} onChange={function (e) { setAnuncioForm(Object.assign({}, anuncioForm, { titulo: e.target.value })); }} placeholder="Título del anuncio..." required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all" />
              <textarea value={anuncioForm.contenido} onChange={function (e) { setAnuncioForm(Object.assign({}, anuncioForm, { contenido: e.target.value })); }} placeholder="Contenido informativo..." rows={4} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all" />
              <div className="flex items-center gap-3 px-1">
                <input type="checkbox" id="importante-check" checked={anuncioForm.importante} onChange={function (e) { setAnuncioForm(Object.assign({}, anuncioForm, { importante: e.target.checked })); }} className="rounded border-gray-300 text-sky-500 focus:ring-sky-500" />
                <label htmlFor="importante-check" className="text-sm font-bold text-navy-900 dark:text-gray-300">Marcar como urgente</label>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1.5">Destinatario</label>
                  <select value={anuncioForm.tipoDestino} onChange={function (e) { setAnuncioForm(Object.assign({}, anuncioForm, { tipoDestino: e.target.value })); }} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all">
                    <option value="asignatura">Esta Asignatura</option>
                    <option value="grado">Todo el Grado</option>
                    <option value="grupo">Un Grupo específico</option>
                    <option value="general">Global (Todos)</option>
                  </select>
                </div>
                {anuncioForm.tipoDestino === 'grado' && (
                  <div>
                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1.5">Grado</label>
                    <select value={anuncioForm.gradoId} onChange={function (e) { setAnuncioForm(Object.assign({}, anuncioForm, { gradoId: e.target.value })); }} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all">
                      <option value="">Selecciona grado</option>
                      {gradosList.map(function (g) { return <option key={g.id} value={g.id}>{g.nombre} ({g.cursoAcademico})</option>; })}
                    </select>
                  </div>
                )}
                {anuncioForm.tipoDestino === 'grupo' && (
                  <div>
                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1.5">Grupo</label>
                    <select value={anuncioForm.grupoId} onChange={function (e) { setAnuncioForm(Object.assign({}, anuncioForm, { grupoId: e.target.value })); }} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all">
                      <option value="">Selecciona grupo</option>
                      {grupos.map(function (gr) { return <option key={gr.id} value={gr.id}>{gr.nombre} ({gr.tipo})</option>; })}
                    </select>
                  </div>
                )}
              </div>
              <button type="submit" className="w-full md:w-auto rounded-xl bg-sky-500 px-8 py-2.5 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5">Publicar ahora</button>
            </form>
          )}
          {anuncios.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
              <div className="text-4xl mb-4 opacity-30">📢</div>
              <p className="text-gray-500 dark:text-gray-400 font-medium">No hay anuncios publicados en este curso</p>
            </div>
          ) : (
            <div className="space-y-4">
              {anuncios.map(function (a) {
                let destino = '';
                if (a.esGeneral) destino = 'Global';
                else if (a.gradoNombre) destino = 'Grado: ' + a.gradoNombre;
                else if (a.grupoNombre) destino = 'Grupo: ' + a.grupoNombre;
                else if (a.asignaturaNombre) destino = 'Esta asignatura';
                return (
                  <div key={a.id} className={'rounded-xl bg-white dark:bg-navy-950 p-6 shadow-sm border border-gray-100 dark:border-navy-900 transition-all hover:shadow-md ' + (a.importante ? 'border-l-4 border-l-sky-500 dark:border-l-sky-500' : 'border-l-4 border-l-transparent')}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                          {a.importante && <span className="text-[10px] font-bold uppercase py-0.5 px-2 rounded bg-sky-100 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800">Urgente</span>}
                          <h4 className="font-bold text-navy-900 dark:text-white truncate">{a.titulo}</h4>
                        </div>
                        <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">{a.autorNombre} · {new Date(a.fechaCreacion).toLocaleString('es-ES')}</p>
                        <div className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-bold text-sky-600 dark:text-sky-400 uppercase tracking-tighter bg-sky-50 dark:bg-sky-900/20 px-2 py-1 rounded-lg border border-sky-100 dark:border-sky-900/50">
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                          {destino}
                        </div>
                      </div>
                      {canManageContent && (
                        <button
                          onClick={function () { if (confirm('¿Eliminar este anuncio?')) anunciosApi.delete(a.id).then(loadAnuncios); }}
                          className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
                          title="Eliminar anuncio"
                        >
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      )}
                    </div>
                    <p className="mt-4 text-sm text-navy-900 dark:text-gray-300 whitespace-pre-wrap leading-relaxed border-t border-gray-50 dark:border-navy-900 pt-4">{a.contenido}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===== MATERIALES TAB ===== */}
      {tab === 'materiales' && (
        <div>
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-xl font-bold text-navy-900 dark:text-white">Materiales del curso</h3>
            <div className="flex gap-2">
              {canManageContent && (
                <button
                  onClick={function () { setShowCarpetaForm(!showCarpetaForm); }}
                  className="rounded-xl bg-teal-500/10 border border-teal-500/20 px-4 py-2 text-sm font-bold text-teal-600 dark:text-teal-400 hover:bg-teal-500/20 transition-all"
                >
                  {showCarpetaForm ? 'Cancelar' : '+ Carpeta'}
                </button>
              )}
              {canManageContent && (
                <button
                  onClick={function () { setShowMaterialForm(!showMaterialForm); }}
                  className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5"
                >
                  {showMaterialForm ? 'Cancelar' : '+ Nuevo material'}
                </button>
              )}
            </div>
          </div>

          {showMaterialForm && (
            <form onSubmit={handleCreateMaterial} className="mb-8 space-y-4 rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-lg border border-gray-100 dark:border-navy-900 transition-colors animate-in fade-in slide-in-from-top-4">
              <input type="text" value={materialForm.titulo} onChange={function (e) { setMaterialForm(Object.assign({}, materialForm, { titulo: e.target.value })); }} placeholder="Título del material..." required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
              <textarea value={materialForm.descripcion} onChange={function (e) { setMaterialForm(Object.assign({}, materialForm, { descripcion: e.target.value })); }} placeholder="Descripción (opcional)..." rows={2} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" value={materialForm.urlRecurso} onChange={function (e) { setMaterialForm(Object.assign({}, materialForm, { urlRecurso: e.target.value })); }} placeholder="URL del archivo o recurso..." className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
                <select value={materialForm.tipo} onChange={function (e) { setMaterialForm(Object.assign({}, materialForm, { tipo: e.target.value })); }} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all">
                  <option value="DOCUMENTO">DOCUMENTO (PDF, DOCX...)</option>
                  <option value="VIDEO">VIDEO (YouTube, Vimeo...)</option>
                  <option value="ENLACE">ENLACE WEB</option>
                  <option value="PRESENTACION">PRESENTACIÓN</option>
                  <option value="EJERCICIO">EJERCICIO / PRÁCTICA</option>
                  <option value="OTRO">OTRO RECURSO</option>
                </select>
              </div>
              <button type="submit" className="w-full md:w-auto rounded-xl bg-sky-500 px-8 py-2.5 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5">Subir material</button>
            </form>
          )}

          {showCarpetaForm && (
            <form onSubmit={handleCreateCarpeta} className="mb-8 space-y-4 rounded-2xl bg-teal-50/50 dark:bg-teal-900/10 p-6 shadow-sm border border-teal-200 dark:border-teal-900/30 transition-colors animate-in fade-in slide-in-from-top-4">
              <h4 className="text-sm font-bold text-teal-700 dark:text-teal-400 uppercase tracking-widest">Nueva Carpeta</h4>
              <div className="flex flex-col md:flex-row gap-3">
                <input type="text" value={carpetaForm.nombre} onChange={function (e) { setCarpetaForm(Object.assign({}, carpetaForm, { nombre: e.target.value })); }} placeholder="Nombre de la carpeta..." required className="flex-1 rounded-lg border border-teal-200 dark:border-teal-900/50 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:ring-teal-500 focus:border-teal-500 transition-all" />
                <button type="submit" className="rounded-xl bg-teal-600 px-6 py-2 text-sm font-bold text-white shadow-lg shadow-teal-600/20 hover:bg-teal-700 transition-all">Crear carpeta</button>
              </div>
            </form>
          )}

          {/* Carpetas listing */}
          {carpetas.length > 0 && (
            <div className="mb-8">
              <h4 className="mb-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest px-1">Carpetas organizadoras</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {carpetas.map(function (c) {
                  return (
                    <div key={c.id} className="group relative flex flex-col items-center justify-center gap-2 rounded-2xl bg-white dark:bg-navy-950 p-4 text-center border border-gray-100 dark:border-navy-900 hover:border-teal-300 dark:hover:border-teal-900 transition-all hover:shadow-md">
                      <div className="text-3xl text-teal-500 dark:text-teal-400">📁</div>
                      <span className="text-xs font-bold text-navy-900 dark:text-gray-300 truncate w-full">{c.nombre}</span>
                      {canManageContent && (
                        <button
                          onClick={function () { if (confirm('¿Eliminar carpeta?')) carpetasApi.delete(c.id).then(function () { loadCarpetas(); }); }}
                          className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 p-1 rounded-md text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {materiales.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
              <div className="text-4xl mb-4 opacity-30">📚</div>
              <p className="text-gray-500 dark:text-gray-400 font-medium">Aún no se han compartido materiales en esta asignatura</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {materiales.map(function (m) {
                return (
                  <div key={m.id} className="group flex flex-col rounded-2xl bg-white dark:bg-navy-950 p-5 shadow-sm border border-gray-100 dark:border-navy-900 transition-all hover:shadow-lg hover:-translate-y-1">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-sky-50 dark:bg-sky-900/20 flex items-center justify-center text-2xl shadow-inner group-hover:bg-sky-100 dark:group-hover:bg-sky-900/40 transition-colors">
                        {getMaterialIcon(m.tipo)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-navy-900 dark:text-white truncate" title={m.titulo}>{m.titulo}</h4>
                        <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mt-0.5">{m.tipo} · {m.autorNombre}</p>
                      </div>
                    </div>
                    {m.descripcion && <p className="mt-4 text-sm text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-2">{m.descripcion}</p>}
                    <div className="mt-auto pt-5 flex items-center justify-between border-t border-gray-50 dark:border-navy-900/50">
                      {m.urlRecurso ? (
                        <a
                          href={m.urlRecurso}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-xs font-bold text-sky-500 hover:text-sky-600 transition-colors"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                          Abrir recurso
                        </a>
                      ) : (
                        <span className="text-xs text-gray-400">Sin archivo</span>
                      )}
                      {canManageContent && (
                        <button
                          onClick={function () { if (confirm('¿Eliminar este material?')) materialesApi.delete(m.id).then(loadMateriales); }}
                          className="p-1 px-2 rounded-md text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 text-xs font-bold transition-all"
                        >
                          Eliminar
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===== HORARIOS TAB (read-only for students) ===== */}
      {tab === 'horarios' && (
        <div>
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-xl font-bold text-navy-900 dark:text-white">Horarios de clases</h3>
            <button
              onClick={function () {
                var numId = Number(id);
                var endpoint = canManageContent
                  ? clasesApi.descargarHorarioCompletoPdf(numId)
                  : clasesApi.descargarHorarioPdf(numId);
                endpoint.then(function (response) {
                  var blob = new Blob([response.data], { type: 'application/pdf' });
                  var url = window.URL.createObjectURL(blob);
                  var a = document.createElement('a');
                  a.href = url;
                  a.download = 'horario_' + (asignatura?.siglas || numId) + '.pdf';
                  document.body.appendChild(a);
                  a.click();
                  window.URL.revokeObjectURL(url);
                  document.body.removeChild(a);
                }).catch(function () {
                  alert('Error al descargar el PDF de horario');
                });
              }}
              className="flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3M3 17v3a2 2 0 002 2h14a2 2 0 002-2v-3" /></svg>
              Exportar PDF
            </button>
          </div>
          {clases.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
              <div className="text-4xl mb-4 opacity-30">🗓️</div>
              <p className="text-gray-500 dark:text-gray-400 font-medium">No se han definido horarios para esta asignatura aún</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl bg-white dark:bg-navy-950 shadow-lg border border-gray-100 dark:border-navy-900 transition-colors">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-navy-900">
                <thead className="bg-navy-50 dark:bg-navy-900/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Instructor</th>
                    <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Aula / Espacio</th>
                    <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Inicio</th>
                    <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Fin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-navy-900">
                  {clases.map(function (c) {
                    return (
                      <tr key={c.id} className="hover:bg-sky-50/30 dark:hover:bg-sky-900/10 transition-colors">
                        <td className="px-6 py-4 text-sm font-bold text-navy-900 dark:text-white">{c.profesorNombre}</td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 font-medium">
                          <span className="flex items-center gap-1.5">
                            <svg className="w-3.5 h-3.5 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                            {asignatura ? asignatura.aula : '-'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-navy-900 dark:text-white">
                          <span className="bg-gray-100 dark:bg-navy-800 px-2 py-1 rounded text-xs">{c.horaComienzo}</span>
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-navy-900 dark:text-white">
                          <span className="bg-gray-100 dark:bg-navy-800 px-2 py-1 rounded text-xs">{c.horaFin}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ===== TAREAS TAB (admin/profesor only) ===== */}
      {tab === 'tareas' && !selectedTarea && (
        <div>
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-xl font-bold text-navy-900 dark:text-white">Tareas y proyectos</h3>
            {canManageContent && (
              <button
                onClick={function () { setShowTareaForm(!showTareaForm); }}
                className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5"
              >
                {showTareaForm ? 'Cancelar' : '+ Nueva tarea'}
              </button>
            )}
          </div>
          {showTareaForm && (
            <form onSubmit={handleCreateTarea} className="mb-8 space-y-4 rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-lg border border-gray-100 dark:border-navy-900 transition-colors animate-in fade-in slide-in-from-top-4">
              <input type="text" value={tareaForm.titulo} onChange={function (e) { setTareaForm(Object.assign({}, tareaForm, { titulo: e.target.value })); }} placeholder="Título de la tarea..." required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
              <textarea value={tareaForm.descripcion} onChange={function (e) { setTareaForm(Object.assign({}, tareaForm, { descripcion: e.target.value })); }} placeholder="Instrucciones detalladas..." rows={4} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1.5">Tipo</label>
                  <select value={tareaForm.tipoTarea} onChange={function (e) { setTareaForm(Object.assign({}, tareaForm, { tipoTarea: e.target.value })); }} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all">
                    <option value="TAREA">Tarea ordinaria</option>
                    <option value="EVALUACION">Examen / Evaluación</option>
                    <option value="SIMULACRO">Simulacro opcional</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1.5">Fecha límite</label>
                  <input type="datetime-local" value={tareaForm.fechaEntrega} onChange={function (e) { setTareaForm(Object.assign({}, tareaForm, { fechaEntrega: e.target.value })); }} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1.5">Puntaje Max</label>
                  <input type="number" value={tareaForm.puntuacionMaxima} onChange={function (e) { setTareaForm(Object.assign({}, tareaForm, { puntuacionMaxima: Number(e.target.value) })); }} min={0} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
                </div>
              </div>

              {tareaForm.tipoTarea === 'EVALUACION' && (
                <EvaluationConfigPanel
                  config={tareaForm.evaluationConfig}
                  onChange={(newConfig) => setTareaForm({ ...tareaForm, evaluationConfig: newConfig })}
                />
              )}

              <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition">Crear tarea</button>
            </form>
          )}
          {tareas.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
              <div className="text-4xl mb-4 opacity-30">📝</div>
              <p className="text-gray-500 dark:text-gray-400 font-medium">No se han asignado tareas todavía</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {tareas.map(function (t) {
                var isPast = new Date(t.fechaEntrega) < new Date();
                return (
                  <div key={t.id} className="group relative flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-sm border border-gray-100 dark:border-navy-900 transition-all hover:shadow-lg hover:border-sky-200 dark:hover:border-navy-800 cursor-pointer" onClick={function () { handleSelectTarea(t); }}>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-navy-50 dark:bg-navy-900 text-sky-500 dark:text-sky-400">
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
                        </span>
                        <h4 className="font-bold text-navy-900 dark:text-white truncate">{t.titulo}</h4>
                      </div>
                      <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest pl-11">Asignado por {t.creadorNombre}</p>
                      {t.descripcion && <p className="mt-4 text-sm text-gray-500 dark:text-gray-400 pl-11 line-clamp-1">{t.descripcion}</p>}
                    </div>
                    <div className="flex flex-col md:items-end gap-3 pl-11 md:pl-0">
                      <div className="flex items-center gap-2">
                        <span className={'rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ' + (isPast ? 'bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400' : 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400')}>
                          {isPast ? 'Cerrada' : 'Abierta'}
                        </span>
                        <span className="text-[10px] font-bold text-navy-900 dark:text-gray-300 bg-gray-100 dark:bg-navy-900 px-3 py-1 rounded-full">{t.puntuacionMaxima} pts</span>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">Entrega: {new Date(t.fechaEntrega).toLocaleDateString('es-ES')}</p>
                        <p className="text-xs font-bold text-sky-500 dark:text-sky-400 mt-1">{t.totalEntregas} entregas recibidas</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===== TAREA DETAIL ===== */}
      {tab === 'tareas' && selectedTarea && (
        <div className="animate-in fade-in slide-in-from-left-4 duration-300">
          <button onClick={function () { setSelectedTarea(null); }} className="mb-6 flex items-center gap-2 text-xs font-bold text-sky-500 hover:text-sky-600 transition-colors bg-sky-50 dark:bg-sky-900/20 px-4 py-2 rounded-xl border border-sky-100 dark:border-sky-900/50">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Volver a la lista
          </button>
          <div className="mb-8 rounded-2xl bg-white dark:bg-navy-950 p-8 shadow-lg border border-gray-100 dark:border-navy-900 transition-colors">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-gray-100 dark:border-navy-900">
              <div>
                <h3 className="text-2xl font-bold text-navy-900 dark:text-white">{selectedTarea.titulo}</h3>
                <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mt-1">ID Tarea: #{selectedTarea.id}</p>
              </div>
              <div className="flex gap-4">
                <div className="text-right">
                  <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1">Puntaje Máximo</p>
                  <p className="text-xl font-bold text-sky-500">{selectedTarea.puntuacionMaxima} pts</p>
                </div>
                <div className="text-right border-l border-gray-100 dark:border-navy-900 pl-4">
                  <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">Fecha Límite</p>
                  <p className="text-sm font-bold text-navy-900 dark:text-white">{new Date(selectedTarea.fechaEntrega).toLocaleString('es-ES')}</p>
                </div>
              </div>
            </div>
            <p className="text-sm text-navy-900 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{selectedTarea.descripcion}</p>
          </div>

          <div className="mb-4 flex items-center justify-between">
            <h4 className="font-semibold text-gray-900">Entregas ({entregas.length})</h4>
            {isEstudiante && (
              <button onClick={function () { setShowEntregaForm(!showEntregaForm); }} className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 transition">
                {showEntregaForm ? 'Cancelar' : 'Enviar entrega'}
              </button>
            )}
          </div>

          {showEntregaForm && (
            <form onSubmit={handleSubmitEntrega} className="mb-4 space-y-3 rounded-xl bg-white p-5 shadow-sm">
              <textarea value={entregaForm.contenido} onChange={function (e) { setEntregaForm(Object.assign({}, entregaForm, { contenido: e.target.value })); }} placeholder="Tu respuesta..." rows={4} required className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
              <div className="space-y-1">
                <label className="block text-xs font-medium text-gray-500">Archivo adjunto</label>
                <input
                  type="file"
                  onChange={function (e) { if (e.target.files) setSelectedFile(e.target.files[0]); }}
                  className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                />
              </div>
              <div className="text-xs text-gray-400 text-center">O bien, indica una URL:</div>
              <input type="text" value={entregaForm.urlAdjunto} onChange={function (e) { setEntregaForm(Object.assign({}, entregaForm, { urlAdjunto: e.target.value })); }} placeholder="URL adjunto (opcional)" className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
              <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition">Enviar entrega</button>
            </form>
          )}

          {entregas.length === 0 ? (
            <p className="rounded-xl bg-white p-6 text-center text-gray-500 shadow-sm">No hay entregas aun</p>
          ) : (
            <div className="space-y-3">
              {entregas.map(function (en) {
                return (
                  <div key={en.id} className="rounded-xl bg-white p-4 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{en.estudianteNombre}</p>
                        <p className="text-xs text-gray-400">{new Date(en.fechaEntrega).toLocaleString('es-ES')}</p>
                      </div>
                      {en.calificacion !== null ? (
                        <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-sm font-semibold text-green-800">
                          {en.calificacion}/{selectedTarea!.puntuacionMaxima}
                        </span>
                      ) : (
                        canManageContent && (
                          <button onClick={function () { handleCalificar(en.id); }} className="rounded bg-amber-50 px-2 py-1 text-xs text-amber-700 hover:bg-amber-100">
                            Calificar
                          </button>
                        )
                      )}
                    </div>
                    <p className="mt-2 text-sm text-gray-600 whitespace-pre-wrap">{en.contenido}</p>
                    {en.urlAdjunto && <a href={en.urlAdjunto} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm text-indigo-600">[Adjunto]</a>}
                    {en.comentarioProfesor && <p className="mt-2 rounded bg-blue-50 p-2 text-sm text-blue-700">{en.comentarioProfesor}</p>}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===== EVALUACIONES TAB (all users, read-only for students) ===== */}
      {tab === 'evaluaciones' && !selectedTarea && (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Pruebas de evaluacion</h3>
          </div>
          {tareas.filter(function (t) { return t.tipoTarea === 'EVALUACION'; }).length === 0 ? (
            <p className="rounded-xl bg-white p-8 text-center text-gray-500 shadow-sm">No hay pruebas de evaluacion</p>
          ) : (
            <div className="space-y-3">
              {tareas.filter(function (t) { return t.tipoTarea === 'EVALUACION'; }).map(function (t) {
                var isPast = new Date(t.fechaEntrega) < new Date();
                return (
                  <div key={t.id} className="rounded-xl bg-white p-5 shadow-sm cursor-pointer hover:shadow-md transition" onClick={function () { handleSelectTarea(t); }}>
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold text-gray-900">[E] {t.titulo}</h4>
                        <p className="text-xs text-gray-400">Por: {t.creadorNombre}</p>
                      </div>
                      <div className="text-right">
                        <span className={'rounded-full px-2 py-0.5 text-xs font-medium ' + (isPast ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700')}>
                          {isPast ? 'Cerrada' : 'Abierta'}
                        </span>
                        <p className="mt-1 text-xs text-gray-400">Fecha: {new Date(t.fechaEntrega).toLocaleDateString('es-ES')}</p>
                      </div>
                    </div>
                    {t.descripcion && <p className="mt-2 text-sm text-gray-600">{t.descripcion}</p>}
                    <div className="mt-2 flex gap-3 text-xs text-gray-400">
                      <span>Max: {t.puntuacionMaxima} pts</span>
                      <span>{t.totalEntregas} entregas</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Evaluacion detail view (reuses selectedTarea) */}
      {tab === 'evaluaciones' && selectedTarea && (
        <div>
          <button onClick={function () { setSelectedTarea(null); }} className="mb-4 text-sm text-indigo-600 hover:text-indigo-500">&lt;- Volver a evaluaciones</button>
          <div className="mb-4 rounded-xl bg-white p-5 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900">{selectedTarea.titulo}</h3>
            <p className="text-sm text-gray-500">{selectedTarea.descripcion}</p>
            <div className="mt-2 flex gap-4 text-xs text-gray-400">
              <span>Fecha limite: {new Date(selectedTarea.fechaEntrega).toLocaleString('es-ES')}</span>
              <span>Max: {selectedTarea.puntuacionMaxima} pts</span>
            </div>
          </div>

          {isEstudiante && (
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h4 className="font-semibold text-gray-900">Tu entrega</h4>
                <button onClick={function () { setShowEntregaForm(!showEntregaForm); }} className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 transition">{showEntregaForm ? 'Cancelar' : 'Enviar entrega'}</button>
              </div>
              {showEntregaForm && (
                <form onSubmit={handleSubmitEntrega} className="mb-4 space-y-3 rounded-xl bg-white p-5 shadow-sm">
                  <textarea value={entregaForm.contenido} onChange={function (e) { setEntregaForm(Object.assign({}, entregaForm, { contenido: e.target.value })); }} placeholder="Tu respuesta..." rows={4} required className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                  <input type="text" value={entregaForm.urlAdjunto} onChange={function (e) { setEntregaForm(Object.assign({}, entregaForm, { urlAdjunto: e.target.value })); }} placeholder="URL adjunto (opcional)" className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                  <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition">Enviar</button>
                </form>
              )}
            </div>
          )}

          {canManageContent && (
            <div>
              <h4 className="mb-3 font-semibold text-gray-900">Entregas ({entregas.length})</h4>
              {entregas.length === 0 ? (
                <p className="rounded-xl bg-white p-6 text-center text-gray-500 shadow-sm">No hay entregas aun</p>
              ) : (
                <div className="space-y-3">
                  {entregas.map(function (en) {
                    return (
                      <div key={en.id} className="rounded-xl bg-white p-4 shadow-sm">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium text-gray-900">{en.estudianteNombre}</p>
                            <p className="text-xs text-gray-400">{new Date(en.fechaEntrega).toLocaleString('es-ES')}</p>
                          </div>
                          {en.calificacion !== null ? (
                            <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-sm font-semibold text-green-800">{en.calificacion}/{selectedTarea!.puntuacionMaxima}</span>
                          ) : (
                            <button onClick={function () { handleCalificar(en.id); }} className="rounded bg-amber-50 px-2 py-1 text-xs text-amber-700 hover:bg-amber-100">Calificar</button>
                          )}
                        </div>
                        <p className="mt-2 text-sm text-gray-600 whitespace-pre-wrap">{en.contenido}</p>
                        {en.urlAdjunto && <a href={en.urlAdjunto} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm text-indigo-600">[Adjunto]</a>}
                        {en.comentarioProfesor && <p className="mt-2 rounded bg-blue-50 p-2 text-sm text-blue-700">{en.comentarioProfesor}</p>}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ===== SIMULACROS TAB ===== */}
      {tab === 'simulacros' && !selectedTarea && (
        <div className="animate-in fade-in duration-300">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-navy-900 dark:text-white">Simulacros de examen</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium">Autoevaluación académica sin impacto en la nota final</p>
            </div>
          </div>
          {tareas.filter(function (t) { return t.tipoTarea === 'SIMULACRO'; }).length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
              <div className="text-4xl mb-4 opacity-30">🧪</div>
              <p className="text-gray-500 dark:text-gray-400 font-medium">No hay simulacros disponibles actualmente</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {tareas.filter(function (t) { return t.tipoTarea === 'SIMULACRO'; }).map(function (t) {
                var isPast = new Date(t.fechaEntrega) < new Date();
                return (
                  <div key={t.id} className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-sm border border-gray-100 dark:border-navy-900 border-l-4 border-l-purple-500 hover:shadow-lg transition-all cursor-pointer" onClick={function () { handleSelectTarea(t); }}>
                    <div>
                      <h4 className="font-bold text-navy-900 dark:text-white">{t.titulo}</h4>
                      <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mt-1">Propuesto por {t.creadorNombre}</p>
                    </div>
                    <div className="flex md:items-center gap-4">
                      <div className="text-right">
                        <span className={'inline-block rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ' + (isPast ? 'bg-red-100 text-red-600' : 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400')}>
                          {isPast ? 'Finalizado' : 'Disponible'}
                        </span>
                        <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mt-1">Hasta {new Date(t.fechaEntrega).toLocaleDateString('es-ES')}</p>
                      </div>
                      <div className="flex items-center justify-center w-10 h-10 rounded-full bg-navy-50 dark:bg-navy-900">
                        <svg className="w-5 h-5 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Simulacro detail view */}
      {tab === 'simulacros' && selectedTarea && (
        <div className="animate-in fade-in slide-in-from-left-4 duration-300">
          <button onClick={function () { setSelectedTarea(null); }} className="mb-6 flex items-center gap-2 text-xs font-bold text-purple-500 hover:text-purple-600 transition-colors bg-purple-50 dark:bg-purple-900/20 px-4 py-2 rounded-xl border border-purple-100 dark:border-purple-900/50">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Volver a la lista
          </button>
          <div className="mb-8 rounded-2xl bg-white dark:bg-navy-950 p-8 shadow-lg border border-gray-100 dark:border-navy-900 border-l-8 border-l-purple-500">
            <div className="flex items-center gap-3 mb-4">
              <span className="bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 text-[10px] font-bold uppercase py-1 px-3 rounded-full">Simulacro No puntuable</span>
            </div>
            <h3 className="text-2xl font-bold text-navy-900 dark:text-white mb-2">{selectedTarea.titulo}</h3>
            <p className="text-sm text-navy-900 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{selectedTarea.descripcion}</p>
            <div className="mt-8 pt-6 border-t border-gray-100 dark:border-navy-900 flex flex-wrap gap-6">
              <div>
                <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">Fecha Máxima</p>
                <p className="text-sm font-bold text-navy-900 dark:text-white">{new Date(selectedTarea.fechaEntrega).toLocaleString('es-ES')}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">Puntos de Referencia</p>
                <p className="text-sm font-bold text-navy-900 dark:text-white">{selectedTarea.puntuacionMaxima} pts</p>
              </div>
            </div>
          </div>

          <div className="mb-4 flex items-center justify-between">
            <h4 className="font-semibold text-gray-900">Entregas ({entregas.length})</h4>
            <button onClick={function () { setShowEntregaForm(!showEntregaForm); }} className="rounded-lg bg-purple-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-purple-700 transition">{showEntregaForm ? 'Cancelar' : 'Enviar intento'}</button>
          </div>

          {showEntregaForm && (
            <form onSubmit={handleSubmitEntrega} className="mb-4 space-y-3 rounded-xl bg-white p-5 shadow-sm">
              <textarea value={entregaForm.contenido} onChange={function (e) { setEntregaForm(Object.assign({}, entregaForm, { contenido: e.target.value })); }} placeholder="Tu respuesta..." rows={4} required className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500" />
              <input type="text" value={entregaForm.urlAdjunto} onChange={function (e) { setEntregaForm(Object.assign({}, entregaForm, { urlAdjunto: e.target.value })); }} placeholder="URL adjunto (opcional)" className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500" />
              <button type="submit" className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 transition">Enviar</button>
            </form>
          )}

          {entregas.length === 0 ? (
            <p className="rounded-xl bg-white p-6 text-center text-gray-500 shadow-sm">No hay entregas aun</p>
          ) : (
            <div className="space-y-3">
              {entregas.map(function (en) {
                return (
                  <div key={en.id} className="rounded-xl bg-white p-4 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{en.estudianteNombre}</p>
                        <p className="text-xs text-gray-400">{new Date(en.fechaEntrega).toLocaleString('es-ES')}</p>
                      </div>
                      {en.calificacion !== null ? (
                        <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-sm font-semibold text-purple-800">{en.calificacion}/{selectedTarea!.puntuacionMaxima}</span>
                      ) : canManageContent ? (
                        <button onClick={function () { handleCalificar(en.id); }} className="rounded bg-amber-50 px-2 py-1 text-xs text-amber-700 hover:bg-amber-100">Calificar</button>
                      ) : (
                        <span className="text-xs text-gray-400">Pendiente</span>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-gray-600 whitespace-pre-wrap">{en.contenido}</p>
                    {en.urlAdjunto && <a href={en.urlAdjunto} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm text-indigo-600">[Adjunto]</a>}
                    {en.comentarioProfesor && <p className="mt-2 rounded bg-blue-50 p-2 text-sm text-blue-700">{en.comentarioProfesor}</p>}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===== FORO TAB ===== */}
      {tab === 'foro' && !selectedTema && (
        <div className="animate-in fade-in duration-300">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-xl font-bold text-navy-900 dark:text-white">Foro de discusión</h3>
            <button
              onClick={function () { setShowTemaForm(!showTemaForm); }}
              className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5"
            >
              {showTemaForm ? 'Cancelar' : '+ Nuevo tema'}
            </button>
          </div>
          {showTemaForm && (
            <form onSubmit={handleCreateTema} className="mb-8 space-y-4 rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-lg border border-gray-100 dark:border-navy-900 transition-colors animate-in fade-in slide-in-from-top-4">
              <input type="text" value={temaForm.titulo} onChange={function (e) { setTemaForm(Object.assign({}, temaForm, { titulo: e.target.value })); }} placeholder="Título del debate..." required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
              <textarea value={temaForm.contenido} onChange={function (e) { setTemaForm(Object.assign({}, temaForm, { contenido: e.target.value })); }} placeholder="Inicia la conversación..." rows={4} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
              <button type="submit" className="w-full md:w-auto rounded-xl bg-sky-500 px-8 py-2.5 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5">Abrir debate</button>
            </form>
          )}
          {temas.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
              <div className="text-4xl mb-4 opacity-30">💬</div>
              <p className="text-gray-500 dark:text-gray-400 font-medium">No hay temas abiertos en este foro todavía</p>
            </div>
          ) : (
            <div className="space-y-3">
              {temas.map(function (t) {
                return (
                  <div key={t.id} className="group flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl bg-white dark:bg-navy-950 p-5 shadow-sm border border-gray-100 dark:border-navy-900 transition-all hover:shadow-md hover:border-sky-200 cursor-pointer" onClick={function () { handleSelectTema(t); }}>
                    <div className="flex-1 min-w-0 flex items-center gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-navy-50 dark:bg-navy-900 flex items-center justify-center text-sky-500">
                        {t.fijado ? '📌' : '💬'}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-navy-900 dark:text-white truncate">{t.titulo}</h4>
                        <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mt-0.5">{t.autorNombre} · {new Date(t.fechaCreacion).toLocaleString('es-ES')}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 pl-14 md:pl-0">
                      <div className="text-right">
                        <p className="text-xs font-bold text-navy-900 dark:text-white">{t.totalRespuestas}</p>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">respuestas</p>
                      </div>
                      <div className="w-8 h-8 rounded-lg bg-gray-50 dark:bg-navy-900 flex items-center justify-center text-gray-400 group-hover:bg-sky-500 group-hover:text-white transition-all">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===== FORO TEMA DETAIL ===== */}
      {tab === 'foro' && selectedTema && (
        <div className="animate-in fade-in slide-in-from-left-4 duration-300">
          <button onClick={function () { setSelectedTema(null); }} className="mb-6 flex items-center gap-2 text-xs font-bold text-sky-500 hover:text-sky-600 transition-colors bg-sky-50 dark:bg-sky-900/20 px-4 py-2 rounded-xl border border-sky-100 dark:border-sky-900/50">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Volver al foro
          </button>
          <div className="mb-8 rounded-2xl bg-white dark:bg-navy-950 p-8 shadow-lg border border-gray-100 dark:border-navy-900 transition-colors">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-full bg-navy-50 dark:bg-navy-900 flex items-center justify-center text-xl shadow-inner">👤</div>
              <div>
                <h3 className="text-xl font-bold text-navy-900 dark:text-white">{selectedTema.titulo}</h3>
                <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">{selectedTema.autorNombre} · {new Date(selectedTema.fechaCreacion).toLocaleString('es-ES')}</p>
              </div>
            </div>
            <p className="text-sm text-navy-900 dark:text-gray-300 leading-relaxed whitespace-pre-wrap border-t border-gray-50 dark:border-navy-900/50 pt-6">{selectedTema.contenido}</p>
          </div>

          <div className="mb-6 flex items-center gap-3">
            <h4 className="text-lg font-bold text-navy-900 dark:text-white">Respuestas</h4>
            <span className="bg-sky-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">{selectedTema.respuestas ? selectedTema.respuestas.length : 0}</span>
          </div>

          <div className="space-y-4 mb-8">
            {selectedTema.respuestas && selectedTema.respuestas.map(function (r: ForoRespuesta) {
              return (
                <div key={r.id} className="rounded-xl bg-gray-50 dark:bg-navy-900/30 p-5 border border-transparent dark:border-navy-900 transition-colors">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-bold text-navy-900 dark:text-white">{r.autorNombre}</p>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{new Date(r.fechaCreacion).toLocaleString('es-ES')}</p>
                  </div>
                  <p className="text-sm text-navy-900 dark:text-gray-400 whitespace-pre-wrap leading-relaxed">{r.contenido}</p>
                </div>
              );
            })}
          </div>

          <form onSubmit={handleCreateRespuesta} className="space-y-4 rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-lg border border-gray-100 dark:border-navy-900 transition-colors">
            <textarea value={respuestaForm} onChange={function (e) { setRespuestaForm(e.target.value); }} placeholder="Escribe tu aportación..." rows={3} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
            <button type="submit" className="w-full md:w-auto rounded-xl bg-sky-500 px-8 py-2.5 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5">Enviar respuesta</button>
          </form>
        </div>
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
                          <button onClick={function () { if (confirm('¿Abandonar este grupo?')) gruposApi.selfUnenrol(g.id).then(loadGrupos); }} className="text-[11px] font-bold text-red-500 hover:text-red-600 transition-colors">Abandonar</button>
                        )}
                      </div>
                      {canManageContent && (
                        <div className="flex gap-2">
                          <button onClick={function () { gruposApi.toggleInscribible(g.id).then(loadGrupos); }} className="p-1.5 rounded-lg text-gray-400 hover:text-sky-500 hover:bg-sky-50 dark:hover:bg-sky-900/10 transition-all border border-transparent hover:border-sky-100" title="Alternar inscripción">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>
                          </button>
                          <button onClick={function () { if (confirm('¿Eliminar este grupo?')) gruposApi.delete(g.id).then(loadGrupos); }} className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-all border border-transparent hover:border-red-100" title="Eliminar grupo">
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
      {tab === 'calificaciones' && (
        <div className="animate-in fade-in duration-300">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-xl font-bold text-navy-900 dark:text-white">Panel de Calificaciones</h3>
          </div>

          {misEntregas.filter(function (e) { return e.calificacion !== null; }).length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 mb-8 transition-colors">
              <div className="text-4xl mb-4 opacity-30">🏆</div>
              <p className="text-gray-500 dark:text-gray-400 font-medium">Aún no tienes calificaciones registradas</p>
            </div>
          ) : (
            <div className="mb-10 overflow-hidden rounded-2xl bg-white dark:bg-navy-950 shadow-lg border border-gray-100 dark:border-navy-900 transition-colors">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-navy-900">
                <thead className="bg-navy-50 dark:bg-navy-900/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Tarea / Actividad</th>
                    <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Fecha</th>
                    <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Nota</th>
                    <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Feedback</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-navy-900">
                  {misEntregas.filter(function (e) { return e.calificacion !== null; }).map(function (en) {
                    return (
                      <tr key={en.id} className="hover:bg-sky-50/30 dark:hover:bg-sky-900/10 transition-colors">
                        <td className="px-6 py-4 text-sm font-bold text-navy-900 dark:text-white">{en.tareaTitulo}</td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 font-medium">{new Date(en.fechaEntrega).toLocaleDateString('es-ES')}</td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center justify-center min-w-[3rem] px-2 py-1 rounded-lg bg-sky-500 text-white font-bold text-sm shadow-sm shadow-sky-500/20">{en.calificacion}</span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400 max-w-xs">{en.comentarioProfesor || <span className="italic opacity-50">Sin comentarios</span>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* ===== VALORACIONES DE PROFESORES (ANONIMAS) ===== */}
          <div className="mt-12 mb-8 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-navy-900 dark:text-white">Flash-Feedback de Profesores</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium">Comparte tu opinión de forma 100% anónima para ayudar a mejorar el curso</p>
            </div>
            {isEstudiante && (
              <button onClick={function () { setShowValForm(!showValForm); setValError(''); }} className="rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-teal-500/20 hover:bg-teal-600 transition-all transform hover:-translate-y-0.5">
                {showValForm ? 'Cancelar' : '+ Valorar profesor'}
              </button>
            )}
          </div>

          {showValForm && isEstudiante && (
            <form onSubmit={handleCreateValoracion} className="mb-8 space-y-6 rounded-2xl bg-white dark:bg-navy-950 p-8 shadow-xl border border-teal-100 dark:border-navy-900 transition-colors animate-in zoom-in-95 duration-200">
              <div className="flex items-center gap-3 rounded-xl bg-teal-50 dark:bg-teal-900/10 p-4 text-sm text-teal-700 dark:text-teal-400 border border-teal-100 dark:border-teal-900/20 font-medium">
                <span className="text-xl">🔒</span>
                <span>Tu valoración es estricatmente <strong>anónima</strong>. Solo estudiantes matriculados pueden participar.</span>
              </div>

              {valError && (
                <div className="rounded-xl bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-700 dark:text-red-400 border border-red-200 dark:border-red-900/30 font-bold">{valError}</div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Profesor a valorar</label>
                    <select value={valForm.profesorId} onChange={function (e) { setValForm(Object.assign({}, valForm, { profesorId: Number(e.target.value) })); }} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-all">
                      <option value={0} disabled>Seleccionar docente...</option>
                      {asignatura?.profesorIds.map(function (pid) {
                        return <option key={pid} value={pid}>{'Profesor #' + pid}</option>;
                      })}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Tu calificación: <span className="text-teal-500 dark:text-teal-400 ml-2">{renderStars(valForm.puntuacion)}</span></label>
                    <input type="range" min={1} max={5} value={valForm.puntuacion} onChange={function (e) { setValForm(Object.assign({}, valForm, { puntuacion: Number(e.target.value) })); }} className="w-full h-2 bg-gray-200 dark:bg-navy-900 rounded-lg appearance-none cursor-pointer accent-teal-500" />
                    <div className="flex justify-between text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-tighter"><span>Mejorable</span><span>Excelente</span></div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Comentarios generales</label>
                    <textarea value={valForm.comentario} onChange={function (e) { setValForm(Object.assign({}, valForm, { comentario: e.target.value })); }} rows={3} placeholder="Describe tu experiencia..." className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-all font-medium text-sm" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Propuestas de mejora (Opcional)</label>
                <textarea value={valForm.puntosMejora} onChange={function (e) { setValForm(Object.assign({}, valForm, { puntosMejora: e.target.value })); }} rows={2} placeholder="Sugerencias constructivas sobre metodología, materiales..." className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-all font-medium text-sm" />
              </div>

              <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-4 border-t border-gray-100 dark:border-navy-900">
                <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest italic">
                  <span>⚠️</span> Los envíos pasan por un filtro ético automático
                </div>
                <button type="submit" disabled={valSaving} className="w-full md:w-auto rounded-xl bg-sky-500 px-8 py-2.5 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 disabled:opacity-50 transition-all transform hover:-translate-y-0.5">
                  {valSaving ? 'Enviando...' : 'Enviar valoración anónima'}
                </button>
              </div>
            </form>
          )}

          {valoraciones.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
              <div className="text-4xl mb-4 opacity-30">⭐️</div>
              <p className="text-gray-500 dark:text-gray-400 font-medium">Aún no hay valoraciones públicas para el cuerpo docente</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {valoraciones.map(function (v) {
                return (
                  <div key={v.id} className="group rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-sm border border-gray-100 dark:border-navy-900 transition-all hover:shadow-lg hover:-translate-y-1">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <p className="font-bold text-navy-900 dark:text-white">{v.profesorNombre}</p>
                        <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mt-0.5">{v.fechaCreacion ? new Date(v.fechaCreacion).toLocaleDateString('es-ES') : ''}</p>
                      </div>
                      <span className="text-teal-500 bg-teal-50 dark:bg-teal-900/20 px-2 py-0.5 rounded-lg text-sm">{renderStars(v.puntuacion)}</span>
                    </div>
                    {v.comentario && <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed italic mb-4">"{v.comentario}"</p>}
                    {v.puntosMejora && (
                      <div className="rounded-xl bg-navy-50 dark:bg-navy-900/50 p-3 mb-2 border border-navy-100 dark:border-navy-800">
                        <p className="text-[10px] font-extrabold text-teal-600 dark:text-teal-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5"><svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg> Sugerencia de mejora</p>
                        <p className="text-xs text-navy-900 dark:text-gray-300 font-medium">{v.puntosMejora}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===== ASISTENCIA TAB ===== */}
      {tab === 'asistencia' && (
        <div className="animate-in fade-in duration-300">
          <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-navy-900 dark:text-white">Panel de Asistencia</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium">Registro cronológico de participación en clase</p>
            </div>
            {canManageContent && (
              <div className="flex items-center gap-3 bg-white dark:bg-navy-950 p-2 rounded-xl shadow-sm border border-gray-100 dark:border-navy-900">
                <label className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest pl-2">Fecha de Sesión</label>
                <input type="date" value={asistenciaFecha} onChange={function (e) { setAsistenciaFecha(e.target.value); }} className="rounded-lg border-none bg-navy-50 dark:bg-navy-900 px-3 py-1.5 text-sm font-bold text-navy-900 dark:text-white focus:ring-2 focus:ring-sky-500" />
              </div>
            )}
          </div>

          {canManageContent && asignatura && asignatura.estudianteIds && asignatura.estudianteIds.length > 0 ? (
            <div className="rounded-2xl bg-white dark:bg-navy-950 shadow-lg border border-gray-100 dark:border-navy-900 overflow-hidden transition-colors">
              <table className="w-full divide-y divide-gray-200 dark:divide-navy-900">
                <thead className="bg-navy-50 dark:bg-navy-900/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Estudiante</th>
                    <th className="px-6 py-4 text-center text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Control de Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-navy-900">
                  {asignatura.estudianteIds.map(function (estId) {
                    var registro = asistenciaList.find(function (a) { return a.estudianteId === estId && a.fecha === asistenciaFecha; });
                    var estadoActual = registro ? registro.estado : '';
                    return (
                      <tr key={estId} className="hover:bg-sky-50/30 dark:hover:bg-sky-900/10 transition-colors">
                        <td className="px-6 py-4 text-sm font-bold text-navy-900 dark:text-white">{registro ? registro.estudianteNombre : 'Estudiante #' + estId}</td>
                        <td className="px-6 py-4">
                          <div className="flex justify-center gap-1.5">
                            {(['PRESENTE', 'AUSENTE', 'TARDANZA', 'JUSTIFICADO'] as const).map(function (est) {
                              var config: Record<string, { color: string, label: string }> = {
                                PRESENTE: { color: 'bg-green-500 shadow-green-500/20', label: 'Presente' },
                                AUSENTE: { color: 'bg-red-500 shadow-red-500/20', label: 'Ausente' },
                                TARDANZA: { color: 'bg-amber-500 shadow-amber-500/20', label: 'Tarde' },
                                JUSTIFICADO: { color: 'bg-sky-500 shadow-sky-500/20', label: 'Justificado' }
                              };
                              const isActive = estadoActual === est;
                              return (
                                <button key={est} onClick={function () { handleRegistrarAsistencia(estId, est); }} className={'h-8 min-w-[32px] md:px-3 text-[10px] font-bold rounded-lg transition-all ' + (isActive ? config[est].color + ' text-white shadow-lg' : 'bg-gray-100 dark:bg-navy-900 text-gray-400 dark:text-gray-500 hover:bg-gray-200 dark:hover:bg-navy-800')} title={config[est].label}>
                                  <span className="md:hidden">{config[est].label[0]}</span>
                                  <span className="hidden md:inline">{config[est].label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : isEstudiante ? (
            <div className="animate-in fade-in duration-500">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {(function () {
                  var miAsistencia = asistenciaList.filter(function (a) { return a.estudianteId === meId; });
                  var total = miAsistencia.length;
                  var presentes = miAsistencia.filter(function (a) { return a.estado === 'PRESENTE'; }).length;
                  var ausentes = miAsistencia.filter(function (a) { return a.estado === 'AUSENTE'; }).length;
                  var tardanzas = miAsistencia.filter(function (a) { return a.estado === 'TARDANZA'; }).length;
                  return [
                    { label: 'Sesiones Totales', value: total, color: 'text-navy-900 dark:text-white', bg: 'bg-white dark:bg-navy-950' },
                    { label: 'Asistencias', value: presentes, color: 'text-green-600 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-900/20' },
                    { label: 'Faltas', value: ausentes, color: 'text-red-600 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-900/20' },
                    { label: 'Tardanzas', value: tardanzas, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20' },
                  ].map(function (s) {
                    return (
                      <div key={s.label} className={'rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-navy-900 transition-all ' + s.bg}>
                        <p className={'text-3xl font-black mb-1 ' + s.color}>{s.value}</p>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{s.label}</p>
                      </div>
                    );
                  });
                })()}
              </div>
              {asistenciaList.filter(function (a) { return a.estudianteId === meId; }).length === 0 ? (
                <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
                  <div className="text-4xl mb-4 opacity-30">📅</div>
                  <p className="text-gray-500 dark:text-gray-400 font-medium">Tu historial de asistencia está vacío por ahora</p>
                </div>
              ) : (
                <div className="rounded-2xl bg-white dark:bg-navy-950 shadow-lg border border-gray-100 dark:border-navy-900 overflow-hidden transition-colors">
                  <table className="w-full divide-y divide-gray-200 dark:divide-navy-900">
                    <thead className="bg-navy-50 dark:bg-navy-900/50">
                      <tr>
                        <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Fecha</th>
                        <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Estado de Asistencia</th>
                        <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Observaciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-navy-900">
                      {asistenciaList.filter(function (a) { return a.estudianteId === meId; }).map(function (a) {
                        var config: Record<string, string> = {
                          PRESENTE: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
                          AUSENTE: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
                          TARDANZA: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
                          JUSTIFICADO: 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400'
                        };
                        return (
                          <tr key={a.id} className="hover:bg-sky-50/30 dark:hover:bg-sky-900/10 transition-colors">
                            <td className="px-6 py-4 text-sm font-bold text-navy-900 dark:text-white">{a.fecha}</td>
                            <td className="px-6 py-4"><span className={'rounded-lg px-3 py-1 text-[10px] font-bold uppercase tracking-wider ' + (config[a.estado] || '')}>{a.estado}</span></td>
                            <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400 italic">{a.observacion || <span className="opacity-30">-</span>}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
              <div className="text-4xl mb-4 opacity-30">📊</div>
              <p className="text-gray-500 dark:text-gray-400 font-medium">No se han registrado datos de asistencia disponibles</p>
            </div>
          )}
        </div>
      )}

      {/* ===== PROGRESO TAB ===== */}
      {tab === 'progreso' && (
        <div className="animate-in fade-in duration-300">
          <div className="mb-8">
            <h3 className="text-xl font-bold text-navy-900 dark:text-white">Seguimiento Académico</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium">Analítica de rendimiento y participación</p>
          </div>

          {!progreso ? (
            <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
              <div className="text-4xl mb-4 opacity-30">📈</div>
              <p className="text-gray-500 dark:text-gray-400 font-medium">No hay suficientes datos para generar un informe de progreso</p>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-lg border border-gray-100 dark:border-navy-900 transition-all hover:shadow-xl">
                  <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2 text-center md:text-left">Tareas Totales</p>
                  <p className="text-4xl font-black text-navy-900 dark:text-white text-center md:text-left">{progreso.totalTareas}</p>
                </div>
                <div className="rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-lg border border-gray-100 dark:border-navy-900 transition-all hover:shadow-xl">
                  <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2 text-center md:text-left">Tareas Entregadas</p>
                  <p className="text-4xl font-black text-sky-500 text-center md:text-left">{progreso.tareasEntregadas}</p>
                </div>
                <div className="rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-lg border border-gray-100 dark:border-navy-900 transition-all hover:shadow-xl">
                  <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2 text-center md:text-left">Nota Media</p>
                  <p className="text-4xl font-black text-teal-500 text-center md:text-left">{progreso.promedioCalificaciones.toFixed(1)}</p>
                </div>
                <div className="rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-lg border border-gray-100 dark:border-navy-900 transition-all hover:shadow-xl">
                  <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2 text-center md:text-left">Clases Asistidas</p>
                  <p className="text-4xl font-black text-amber-500 text-center md:text-left">{progreso.clasesAsistidas}<span className="text-sm font-bold text-gray-400 ml-1">/{progreso.totalClases}</span></p>
                </div>
              </div>

              <div className="rounded-2xl bg-white dark:bg-navy-950 p-8 shadow-lg border border-gray-100 dark:border-navy-900 transition-colors">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h4 className="text-lg font-bold text-navy-900 dark:text-white">Progreso de la Asignatura</h4>
                    <p className="text-xs text-gray-400 uppercase font-black tracking-widest mt-1">Porcentaje de avance estimado</p>
                  </div>
                </div>

                <div className="space-y-8">
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm font-bold text-navy-900 dark:text-gray-300">Progreso General</span>
                      <span className="text-xs font-black text-sky-500">{progreso.porcentajeProgreso.toFixed(0)}%</span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-navy-900 p-0.5">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-sky-500 to-teal-500 transition-all duration-1000 shadow-sm"
                        style={{ width: progreso.porcentajeProgreso + '%' }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm font-bold text-navy-900 dark:text-gray-300">Ratio de Asistencia</span>
                      <span className="text-xs font-black text-amber-500">{progreso.porcentajeAsistencia.toFixed(0)}%</span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-navy-900 p-0.5">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-600 transition-all duration-1000 shadow-sm"
                        style={{ width: progreso.porcentajeAsistencia + '%' }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===== RUBRICAS TAB ===== */}
      {tab === 'rubricas' && (
        <div className="animate-in fade-in duration-300">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-navy-900 dark:text-white">Rúbricas de Evaluación</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium">Criterios objetivos para una calificación transparente</p>
            </div>
            {canManageContent && (
              <button
                onClick={function () { setShowRubricaForm(!showRubricaForm); }}
                className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5"
              >
                {showRubricaForm ? 'Cancelar' : '+ Nueva rúbrica'}
              </button>
            )}
          </div>

          {showRubricaForm && canManageContent && (
            <form onSubmit={handleCreateRubrica} className="mb-8 space-y-6 rounded-2xl bg-white dark:bg-navy-950 p-8 shadow-xl border border-gray-100 dark:border-navy-900 transition-all animate-in slide-in-from-top-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Nombre de la Rúbrica</label>
                    <input type="text" value={rubricaForm.nombre} onChange={function (e) { setRubricaForm(Object.assign({}, rubricaForm, { nombre: e.target.value })); }} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Tarea Vinculada</label>
                    <select value={rubricaForm.tareaId} onChange={function (e) { setRubricaForm(Object.assign({}, rubricaForm, { tareaId: Number(e.target.value) })); }} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all">
                      <option value={0} disabled>Seleccionar tarea asociada...</option>
                      {tareas.map(function (t) { return <option key={t.id} value={t.id}>{t.titulo}</option>; })}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Instrucciones o Detalles</label>
                  <textarea value={rubricaForm.descripcion} onChange={function (e) { setRubricaForm(Object.assign({}, rubricaForm, { descripcion: e.target.value })); }} rows={4} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
                </div>
              </div>

              {/* Criterios section */}
              <div className="pt-6 border-t border-gray-100 dark:border-navy-900">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-sm font-bold text-navy-900 dark:text-white uppercase tracking-widest">Dimensiones de Evaluación</h4>
                  <button type="button" onClick={addCriterio} className="text-[10px] font-bold bg-navy-100 dark:bg-navy-900 text-sky-600 dark:text-sky-400 px-3 py-1.5 rounded-lg hover:bg-sky-500 hover:text-white transition-all">+ Añadir Dimensión</button>
                </div>

                <div className="grid gap-4">
                  {rubricaForm.criterios.map(function (c, idx) {
                    return (
                      <div key={idx} className="group relative rounded-2xl border border-gray-100 dark:border-navy-900 bg-gray-50/50 dark:bg-navy-900/30 p-6 transition-all hover:bg-white dark:hover:bg-navy-900 hover:shadow-md">
                        <button type="button" onClick={function () { removeCriterio(idx); }} className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>

                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                          <div className="md:col-span-3">
                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-tighter mb-1 block">Título del Criterio</label>
                            <input type="text" value={c.nombre} onChange={function (e) { updateCriterio(idx, 'nombre', e.target.value); }} placeholder="Ej: Calidad técnica, Ortografía..." className="w-full bg-transparent border-none p-0 text-sm font-bold text-navy-900 dark:text-white focus:ring-0 placeholder-gray-300" />
                          </div>
                          <div>
                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-tighter mb-1 block">Peso (Pts)</label>
                            <input type="number" value={c.puntuacionMaxima} onChange={function (e) { updateCriterio(idx, 'puntuacionMaxima', Number(e.target.value)); }} className="w-full bg-transparent border-none p-0 text-sm font-bold text-sky-500 focus:ring-0" />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                          <input type="text" value={c.nivelExcelente} onChange={function (e) { updateCriterio(idx, 'nivelExcelente', e.target.value); }} placeholder="Excelente..." className="rounded-lg border border-gray-200 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-xs focus:border-green-500" />
                          <input type="text" value={c.nivelBueno} onChange={function (e) { updateCriterio(idx, 'nivelBueno', e.target.value); }} placeholder="Bueno..." className="rounded-lg border border-gray-200 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-xs focus:border-sky-500" />
                          <input type="text" value={c.nivelSuficiente} onChange={function (e) { updateCriterio(idx, 'nivelSuficiente', e.target.value); }} placeholder="Suficiente..." className="rounded-lg border border-gray-200 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-xs focus:border-amber-500" />
                          <input type="text" value={c.nivelInsuficiente} onChange={function (e) { updateCriterio(idx, 'nivelInsuficiente', e.target.value); }} placeholder="Insuficiente..." className="rounded-lg border border-gray-200 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-xs focus:border-red-500" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button type="submit" className="rounded-xl bg-sky-500 px-8 py-3 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5">Finalizar y Crear Rúbrica</button>
              </div>
            </form>
          )}

          {rubricasList.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
              <div className="text-4xl mb-4 opacity-30">⚖️</div>
              <p className="text-gray-500 dark:text-gray-400 font-medium">No se han definido rúbricas para esta asignatura</p>
            </div>
          ) : (
            <div className="space-y-6">
              {rubricasList.map(function (r) {
                return (
                  <div key={r.id} className="rounded-2xl bg-white dark:bg-navy-950 p-8 shadow-lg border border-gray-100 dark:border-navy-900 transition-all">
                    <div className="flex items-start justify-between mb-6">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="bg-sky-500 text-white text-[10px] font-bold uppercase py-0.5 px-2 rounded-lg">Rúbrica Oficial</span>
                          <h4 className="text-lg font-bold text-navy-900 dark:text-white">{r.nombre}</h4>
                        </div>
                        {r.tareaTitulo && <p className="text-xs font-bold text-sky-600 dark:text-sky-400 uppercase tracking-widest">Vinculada a: {r.tareaTitulo}</p>}
                        {r.descripcion && <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 font-medium max-w-2xl">{r.descripcion}</p>}
                      </div>
                      {canManageContent && (
                        <button onClick={function () { if (confirm('¿Eliminar rúbrica?')) rubricasApi.eliminar(r.id).then(function () { loadRubricas(Number(id)); }); }} className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-all">
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      )}
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-gray-100 dark:border-navy-900">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-navy-50/50 dark:bg-navy-900/50">
                            <th className="p-4 text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-navy-900">Dimensión</th>
                            <th className="p-4 text-center text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-navy-900">Pts</th>
                            <th className="p-4 text-[10px] font-bold uppercase tracking-widest text-green-600 border-b border-gray-100 dark:border-navy-900">Excelente</th>
                            <th className="p-4 text-[10px] font-bold uppercase tracking-widest text-sky-600 border-b border-gray-100 dark:border-navy-900">Bueno</th>
                            <th className="p-4 text-[10px] font-bold uppercase tracking-widest text-amber-600 border-b border-gray-100 dark:border-navy-900">Regular</th>
                            <th className="p-4 text-[10px] font-bold uppercase tracking-widest text-red-600 border-b border-gray-100 dark:border-navy-900">Insuficiente</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-navy-900">
                          {r.criterios && r.criterios.map(function (c) {
                            return (
                              <tr key={c.id} className="hover:bg-gray-50/50 dark:hover:bg-navy-900/20 transition-colors">
                                <td className="p-4 text-xs font-bold text-navy-900 dark:text-white">{c.nombre}</td>
                                <td className="p-4 text-center text-xs font-black text-sky-500">{c.puntuacionMaxima}</td>
                                <td className="p-4 text-[10px] font-medium text-gray-600 dark:text-gray-400 leading-tight min-w-[120px]">{c.nivelExcelente || '-'}</td>
                                <td className="p-4 text-[10px] font-medium text-gray-600 dark:text-gray-400 leading-tight min-w-[120px]">{c.nivelBueno || '-'}</td>
                                <td className="p-4 text-[10px] font-medium text-gray-600 dark:text-gray-400 leading-tight min-w-[120px]">{c.nivelSuficiente || '-'}</td>
                                <td className="p-4 text-[10px] font-medium text-gray-600 dark:text-gray-400 leading-tight min-w-[120px]">{c.nivelInsuficiente || '-'}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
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
                  {estudiantesList.filter(function (e) { return !(asignatura && asignatura.estudianteIds && asignatura.estudianteIds.indexOf(e.id) !== -1); }).map(function (est) {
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
                  onChange={function (e) { if (e.target.files) setCsvFile(e.target.files[0]); }}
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
                {asignatura.estudianteIds.map(function (estId) {
                  var estData = estudiantesList.find(function (u) { return u.id === estId; });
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
                      <button onClick={function () { if (confirm('¿Deseas desmatricular a este estudiante?')) handleRemoveEstudiante(estId); }} className="text-[10px] font-black text-gray-400 hover:text-red-500 uppercase tracking-widest transition-colors border border-gray-200 dark:border-navy-800 rounded-lg px-3 py-1.5 hover:border-red-200">Baja</button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* ===== LOGROS TAB ===== */}
      {tab === 'logros' && (
        <div className="animate-in fade-in duration-300">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-navy-900 dark:text-white">Sistema de Logros</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium">Recompensas y hitos alcanzados en esta asignatura</p>
            </div>
            {isAdmin && (
              <button
                onClick={function () { setShowLogroForm(!showLogroForm); }}
                className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5"
              >
                {showLogroForm ? 'Cancelar' : '+ Nuevo logro'}
              </button>
            )}
          </div>

          {showLogroForm && isAdmin && (
            <form onSubmit={handleCreateLogro} className="mb-8 space-y-6 rounded-2xl bg-white dark:bg-navy-950 p-8 shadow-xl border border-gray-100 dark:border-navy-900 transition-all animate-in slide-in-from-top-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Código Único</label>
                    <input type="text" value={logroForm.codigo} onChange={function (e) { setLogroForm(Object.assign({}, logroForm, { codigo: e.target.value })); }} required placeholder="LOGRO_001" className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Emoji/Icono</label>
                    <input type="text" value={logroForm.icono} onChange={function (e) { setLogroForm(Object.assign({}, logroForm, { icono: e.target.value })); }} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Nombre del Logro</label>
                  <input type="text" value={logroForm.nombre} onChange={function (e) { setLogroForm(Object.assign({}, logroForm, { nombre: e.target.value })); }} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Descripción Detallada</label>
                <textarea value={logroForm.descripcion} onChange={function (e) { setLogroForm(Object.assign({}, logroForm, { descripcion: e.target.value })); }} rows={2} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Categoría</label>
                  <select value={logroForm.categoria} onChange={function (e) { setLogroForm(Object.assign({}, logroForm, { categoria: e.target.value })); }} className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-sm text-navy-900 dark:text-white focus:border-sky-500 transition-all">
                    <option value="ACADEMICO">Académico</option>
                    <option value="SOCIAL">Social</option>
                    <option value="ASISTENCIA">Asistencia</option>
                    <option value="ESPECIAL">Especial</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Valor Objetivo</label>
                  <input type="number" value={logroForm.valorObjetivo} onChange={function (e) { setLogroForm(Object.assign({}, logroForm, { valorObjetivo: Number(e.target.value) })); }} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
                </div>
              </div>
              <div className="flex justify-end">
                <button type="submit" className="rounded-xl bg-sky-500 px-8 py-3 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5">Crear Logro</button>
              </div>
            </form>
          )}

          {logros.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
              <div className="text-4xl mb-4 opacity-30">✨</div>
              <p className="text-gray-500 dark:text-gray-400 font-medium">Todavía no hay hazañas registradas en esta asignatura</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {logros.map(function (l) {
                return (
                  <div key={l.id} className={'group relative overflow-hidden rounded-2xl bg-white dark:bg-navy-950 p-6 shadow-lg border transition-all transform hover:-translate-y-1 ' + (l.obtenido ? 'border-amber-200 dark:border-amber-900/50 bg-amber-50/10' : 'border-gray-100 dark:border-navy-900 opacity-60 grayscale')}>
                    <div className="flex items-center gap-4 mb-4">
                      <div className={'flex h-14 w-14 items-center justify-center rounded-2xl text-4xl shadow-inner ' + (l.obtenido ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/20' : 'bg-gray-100 text-gray-400 dark:bg-navy-900')}>
                        {l.icono}
                      </div>
                      <div>
                        <h4 className="font-black text-navy-900 dark:text-white uppercase tracking-tight">{l.nombre}</h4>
                        <span className="text-[10px] font-black uppercase tracking-widest text-sky-500">{l.categoria}</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium leading-relaxed">{l.descripcion}</p>

                    {l.obtenido ? (
                      <div className="mt-4 flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-green-100 dark:bg-green-900/20 rounded-full overflow-hidden">
                          <div className="h-full w-full bg-green-500" />
                        </div>
                        <span className="text-[9px] font-black text-green-600 dark:text-green-400 uppercase tracking-widest">Desbloqueado</span>
                      </div>
                    ) : (
                      <div className="mt-4 flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-gray-100 dark:bg-navy-900 rounded-full overflow-hidden">
                          <div className="h-full w-1/3 bg-gray-300 dark:bg-navy-800" />
                        </div>
                        <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">En Progreso</span>
                      </div>
                    )}

                    {l.obtenido && <div className="absolute -top-2 -right-2 w-12 h-12 bg-amber-500 rotate-45 flex items-end justify-center pb-1 shadow-lg"><span className="text-white text-[10px] font-black -rotate-45 mb-1">★</span></div>}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
      {/* ===== TUTORÍAS TAB ===== */}
      {tab === 'tutorias' && (
        <div className="animate-in fade-in duration-300 space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-navy-900 dark:text-white">Sesiones de Tutoría</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium">Reserva de citas personalizadas con el profesorado</p>
            </div>
            {canManageContent && (
              <button
                onClick={function () { setShowHorarioForm(!showHorarioForm); setTutoriaError(''); }}
                className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5"
              >
                {showHorarioForm ? 'Cancelar' : '+ Publicar Horario'}
              </button>
            )}
          </div>

          {tutoriaError && (
            <div className="rounded-xl bg-red-50 dark:bg-red-900/20 p-4 border border-red-100 dark:border-red-900/50 text-sm font-bold text-red-600 dark:text-red-400 animate-pulse">{tutoriaError}</div>
          )}

          {/* ===== TEACHER: Create horario form ===== */}
          {canManageContent && showHorarioForm && (
            <form
              onSubmit={function (e) {
                e.preventDefault();
                setTutoriaError('');
                tutoriasApi.crearHorario({
                  titulo: horarioForm.titulo,
                  diasSemana: horarioForm.diasSemana!,
                  horaInicio: horarioForm.horaInicio! + ':00',
                  horaFin: horarioForm.horaFin! + ':00',
                  fechaInicio: horarioForm.fechaInicio!,
                  fechaFin: horarioForm.fechaFin!,
                  duracionMaximaMinutos: horarioForm.duracionMaximaMinutos || undefined,
                  asignaturaId: Number(id),
                }).then(function () {
                  setShowHorarioForm(false);
                  setHorarioForm({ titulo: '', diasSemana: ['MONDAY'], horaInicio: '09:00', horaFin: '10:00', fechaInicio: new Date().toISOString().split('T')[0], fechaFin: '', duracionMaximaMinutos: undefined });
                  loadHorariosTutoria();
                }).catch(function (err: any) { setTutoriaError(err.response?.data?.message || 'Error al crear el horario'); });
              }}
              className="space-y-6 rounded-2xl bg-white dark:bg-navy-950 p-8 shadow-xl border border-sky-100 dark:border-sky-900/30 transition-all animate-in slide-in-from-top-4"
            >
              <h4 className="text-sm font-black text-navy-900 dark:text-white uppercase tracking-widest border-b border-gray-100 dark:border-navy-900 pb-4">Configurar Ventana de Atención</h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Título Descriptivo (Opcional)</label>
                  <input type="text" value={horarioForm.titulo || ''} onChange={function (e) { setHorarioForm(Object.assign({}, horarioForm, { titulo: e.target.value })); }} placeholder="Ej: Consultas Examen Final" className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Días Disponibles</label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'MONDAY', label: 'L' }, { id: 'TUESDAY', label: 'M' }, { id: 'WEDNESDAY', label: 'X' }, { id: 'THURSDAY', label: 'J' }, { id: 'FRIDAY', label: 'V' }
                    ].map(d => (
                      <label key={d.id} className={'flex h-9 w-9 items-center justify-center rounded-xl border-2 transition-all cursor-pointer font-black text-xs ' + ((horarioForm.diasSemana || []).includes(d.id) ? 'bg-sky-500 border-sky-500 text-white shadow-lg' : 'bg-gray-50 dark:bg-navy-900 border-gray-100 dark:border-navy-800 text-gray-400')}>
                        <input
                          type="checkbox"
                          checked={(horarioForm.diasSemana || []).includes(d.id)}
                          onChange={(e) => {
                            const current = horarioForm.diasSemana || [];
                            const newDias = e.target.checked ? [...current, d.id] : current.filter(day => day !== d.id);
                            setHorarioForm({ ...horarioForm, diasSemana: newDias });
                          }}
                          className="hidden"
                        />
                        {d.label}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Hora Inicio</label>
                  <input type="time" value={horarioForm.horaInicio || ''} onChange={function (e) { setHorarioForm(Object.assign({}, horarioForm, { horaInicio: e.target.value })); }} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Hora Fin</label>
                  <input type="time" value={horarioForm.horaFin || ''} onChange={function (e) { setHorarioForm(Object.assign({}, horarioForm, { horaFin: e.target.value })); }} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Desde</label>
                  <input type="date" value={horarioForm.fechaInicio || ''} onChange={function (e) { setHorarioForm(Object.assign({}, horarioForm, { fechaInicio: e.target.value })); }} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Hasta</label>
                  <input type="date" value={horarioForm.fechaFin || ''} onChange={function (e) { setHorarioForm(Object.assign({}, horarioForm, { fechaFin: e.target.value })); }} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Límite de Tiempo por Estudiante (Minutos)</label>
                <div className="flex items-center gap-4">
                  <input type="number" min="5" max="480" value={horarioForm.duracionMaximaMinutos || ''} onChange={function (e) { setHorarioForm(Object.assign({}, horarioForm, { duracionMaximaMinutos: e.target.value ? Number(e.target.value) : undefined })); }} placeholder="Sin límite temporal" className="flex-1 rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500" />
                  <p className="text-[10px] text-gray-400 font-medium italic italic">Recomendado: 15-30 min para una atención eficiente</p>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button type="submit" className="rounded-xl bg-sky-500 px-8 py-3 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5">Publicar Ventana de Tutorías</button>
              </div>
            </form>
          )}

          {/* ===== List of horarios ===== */}
          {horariosTutoria.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
              <div className="text-4xl mb-4 opacity-30">🗓️</div>
              <p className="text-gray-500 dark:text-gray-400 font-medium">No hay horarios de tutoría disponibles actualmente</p>
            </div>
          ) : (
            <div className="grid gap-6">
              {horariosTutoria.map(function (h) {
                var diaNombre: Record<string, string> = { MONDAY: 'Lun', TUESDAY: 'Mar', WEDNESDAY: 'Mié', THURSDAY: 'Jue', FRIDAY: 'Vie', SATURDAY: 'Sáb', SUNDAY: 'Dom' };
                return (
                  <div key={h.id} className="rounded-2xl bg-white dark:bg-navy-950 shadow-lg p-6 border border-gray-100 dark:border-navy-900 transition-all hover:border-sky-200 dark:hover:border-sky-900/50">
                    <div className="flex items-start justify-between flex-wrap gap-4">
                      <div className="flex gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-900/20 flex items-center justify-center text-sky-500 text-2xl">📅</div>
                        <div>
                          <h4 className="text-md font-bold text-navy-900 dark:text-white uppercase tracking-tight">
                            {h.titulo || 'Mesa de Tutoría'}
                          </h4>
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            {(h.diasSemana || []).map(d => (
                              <span key={d} className="bg-gray-100 dark:bg-navy-900 text-[9px] font-black px-2 py-0.5 rounded text-gray-500 dark:text-gray-400">{diaNombre[d] || d}</span>
                            ))}
                            <span className="text-gray-300 dark:text-navy-800 mx-1">|</span>
                            <p className="text-xs font-bold text-sky-600 dark:text-sky-400">
                              {h.horaInicio.substring(0, 5)} — {h.horaFin.substring(0, 5)}
                            </p>
                          </div>
                          <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-2">{h.fechaInicio} ➔ {h.fechaFin} · Por {h.profesorNombre}</p>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        {canManageContent ? (
                          <button
                            onClick={function () { if (confirm('¿Eliminar este horario?')) tutoriasApi.deleteHorario(h.id).then(function () { loadHorariosTutoria(); }); }}
                            className="bg-red-50 dark:bg-red-900/10 text-red-500 p-2.5 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-sm border border-red-100 dark:border-red-900/30"
                          >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        ) : (
                          <button
                            onClick={function () { setSelectedHorario(h); setShowSolicitudForm(true); setSolicitudForm({ fecha: '', horaInicio: h.horaInicio.substring(0, 5), horaFin: h.horaFin.substring(0, 5) }); setTutoriaError(''); }}
                            className="rounded-xl bg-navy-900 dark:bg-navy-800 px-5 py-2.5 text-xs font-black text-white shadow-lg hover:bg-sky-500 transition-all uppercase tracking-widest"
                          >
                            Solicitar Cita
                          </button>
                        )}
                      </div>
                    </div>

                    {/* ===== TEACHER: see bookings for this horario ===== */}
                    {canManageContent && solicitudesTutoria.filter(function (s) { return s.horarioId === h.id; }).length > 0 && (
                      <div className="mt-6 pt-6 border-t border-gray-100 dark:border-navy-900">
                        <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Solicitudes Recibidas:</h5>
                        <div className="grid gap-3">
                          {solicitudesTutoria.filter(function (s) { return s.horarioId === h.id; }).map(function (s) {
                            var statusColors: Record<string, string> = { CONFIRMADA: 'bg-green-100 text-green-700', CANCELADA: 'bg-red-100 text-red-700', PENDIENTE: 'bg-amber-100 text-amber-700' };
                            return (
                              <div key={s.id} className="flex items-center justify-between rounded-xl bg-gray-50/50 dark:bg-navy-900/50 p-4 border border-gray-50 dark:border-navy-900/50">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-full bg-white dark:bg-navy-950 flex items-center justify-center font-bold text-[10px] border border-gray-100 dark:border-navy-800 shadow-sm">{s.estudianteNombre[0]}</div>
                                  <div>
                                    <p className="text-xs font-bold text-navy-900 dark:text-white uppercase tracking-tight">{s.estudianteNombre}</p>
                                    <p className="text-[10px] text-gray-400 font-bold">{s.fecha} · <span className="text-sky-500">{s.horaInicio.substring(0, 5)}–{s.horaFin.substring(0, 5)}</span></p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3">
                                  <span className={'rounded-lg px-2.5 py-1 text-[9px] font-black uppercase tracking-widest ' + (statusColors[s.estado] || 'bg-gray-100')}>
                                    {s.estado}
                                  </span>
                                  {s.estado === 'PENDIENTE' && (
                                    <div className="flex gap-2">
                                      <button onClick={function () { tutoriasApi.confirmarSolicitud(s.id).then(function () { loadSolicitudesTutoria(); }); }} className="bg-white dark:bg-navy-900 p-2 rounded-lg text-green-500 hover:bg-green-500 hover:text-white transition-all shadow-sm border border-green-100 dark:border-green-900/30">✓</button>
                                      <button onClick={function () { tutoriasApi.cancelarSolicitud(s.id).then(function () { loadSolicitudesTutoria(); }); }} className="bg-white dark:bg-navy-900 p-2 rounded-lg text-red-500 hover:bg-red-500 hover:text-white transition-all shadow-sm border border-red-100 dark:border-red-900/30">✕</button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* ===== STUDENT: booking form for this horario ===== */}
                    {!canManageContent && showSolicitudForm && selectedHorario && selectedHorario.id === h.id && (
                      <form
                        onSubmit={function (e) {
                          e.preventDefault();
                          setTutoriaError('');
                          tutoriasApi.solicitarTutoria({
                            horarioId: h.id,
                            fecha: solicitudForm.fecha,
                            horaInicio: solicitudForm.horaInicio + ':00',
                            horaFin: solicitudForm.horaFin + ':00',
                          }).then(function () {
                            setShowSolicitudForm(false);
                            setSelectedHorario(null);
                            loadSolicitudesTutoria();
                          }).catch(function (err: any) { setTutoriaError(err.response?.data?.message || 'Error al solicitar'); });
                        }}
                        className="mt-6 pt-6 border-t border-gray-100 dark:border-navy-900 space-y-4 animate-in slide-in-from-top-2"
                      >
                        <h5 className="text-[10px] font-black text-navy-900 dark:text-white uppercase tracking-widest">Solicitar Nueva Cita</h5>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Fecha</label>
                            <input type="date" value={solicitudForm.fecha} onChange={function (e) { setSolicitudForm(Object.assign({}, solicitudForm, { fecha: e.target.value })); }} required className="w-full rounded-lg border border-gray-200 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-1.5 text-xs text-navy-900 dark:text-white focus:border-sky-500" />
                          </div>
                          <div>
                            <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Hora Inicio</label>
                            <input type="time" value={solicitudForm.horaInicio} onChange={function (e) { setSolicitudForm(Object.assign({}, solicitudForm, { horaInicio: e.target.value })); }} required className="w-full rounded-lg border border-gray-200 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-1.5 text-xs text-navy-900 dark:text-white focus:border-sky-500" />
                          </div>
                          <div>
                            <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Hora Fin</label>
                            <input type="time" value={solicitudForm.horaFin} onChange={function (e) { setSolicitudForm(Object.assign({}, solicitudForm, { horaFin: e.target.value })); }} required className="w-full rounded-lg border border-gray-200 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-1.5 text-xs text-navy-900 dark:text-white focus:border-sky-500" />
                          </div>
                        </div>
                        <div className="flex justify-end gap-3">
                          <button type="button" onClick={function () { setShowSolicitudForm(false); setSelectedHorario(null); setTutoriaError(''); }} className="px-4 py-2 text-[10px] font-black uppercase text-gray-400 hover:text-navy-900 dark:hover:text-white transition-colors">Cerrar</button>
                          <button type="submit" className="rounded-xl bg-sky-500 px-6 py-2 text-xs font-black text-white shadow-lg hover:bg-sky-600 transition-all uppercase tracking-widest">Enviar Solicitud</button>
                        </div>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* ===== STUDENT: My tutoring requests ===== */}
          {!canManageContent && solicitudesTutoria.length > 0 && (
            <div className="pt-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 rounded-xl bg-navy-900 dark:bg-navy-800 text-white shadow-lg">📋</div>
                <h4 className="text-lg font-bold text-navy-900 dark:text-white">Estado de Mis Solicitudes</h4>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {solicitudesTutoria.map(function (s) {
                  var statusConfig: Record<string, { bg: string, text: string, icon: string }> = {
                    CONFIRMADA: { bg: 'bg-green-50 dark:bg-green-900/10', text: 'text-green-600', icon: '✓' },
                    CANCELADA: { bg: 'bg-red-50 dark:bg-red-900/10', text: 'text-red-600', icon: '✕' },
                    PENDIENTE: { bg: 'bg-amber-50 dark:bg-amber-900/10', text: 'text-amber-600', icon: '⌛' }
                  };
                  var conf = statusConfig[s.estado] || { bg: 'bg-gray-50', text: 'text-gray-500', icon: '?' };
                  return (
                    <div key={s.id} className={'rounded-2xl p-6 border shadow-sm transition-all hover:shadow-md ' + conf.bg + ' ' + (s.estado === 'CONFIRMADA' ? 'border-green-100 dark:border-green-900/50' : 'border-gray-100 dark:border-navy-900')}>
                      <div className="flex justify-between items-start mb-4">
                        <span className={'text-2xl ' + conf.text}>{conf.icon}</span>
                        <span className={'text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-white dark:bg-navy-950 shadow-sm border border-gray-100 dark:border-navy-800 ' + conf.text}>{s.estado}</span>
                      </div>
                      <p className="text-xs font-black text-navy-900 dark:text-white uppercase tracking-tight mb-1">{s.fecha}</p>
                      <p className="text-[10px] font-bold text-sky-600 dark:text-sky-400 uppercase tracking-widest mb-3">{s.horaInicio.substring(0, 5)} — {s.horaFin.substring(0, 5)}</p>
                      <div className="pt-3 border-t border-navy-100/30 dark:border-navy-800/50">
                        <p className="text-[9px] text-gray-400 font-black uppercase tracking-tighter">Profesorado Asignado:</p>
                        <p className="text-xs font-bold text-navy-800 dark:text-gray-300 mt-0.5">{s.profesorNombre}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
