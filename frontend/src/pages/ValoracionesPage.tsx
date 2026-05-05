import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../features/auth/context/AuthContext';
import { valoracionesApi, asignaturasApi } from '../api/endpoints';
import type { Valoracion, Asignatura } from '../types';

export default function ValoracionesPage() {
  var auth = useAuth();
  var user = auth.user;
  var isEstudiante = user && user.role === 'ROLE_ESTUDIANTE';
  var isAdmin = user && user.role === 'ROLE_ADMIN';

  var itemsState = useState<Valoracion[]>([]);
  var items = itemsState[0];
  var setItems = itemsState[1];

  var loadingState = useState(true);
  var loading = loadingState[0];
  var setLoading = loadingState[1];

  var showFormState = useState(false);
  var showForm = showFormState[0];
  var setShowForm = showFormState[1];

  var asignaturasState = useState<Asignatura[]>([]);
  var asignaturas = asignaturasState[0];
  var setAsignaturas = asignaturasState[1];

  var formState = useState({
    puntuacion: 5,
    comentario: '',
    puntosMejora: '',
    profesorId: 0,
    asignaturaId: 0,
  });
  var form = formState[0];
  var setForm = formState[1];

  var savingState = useState(false);
  var saving = savingState[0];
  var setSaving = savingState[1];

  var errorState = useState('');
  var formError = errorState[0];
  var setFormError = errorState[1];

  // Profesores de la asignatura seleccionada
  var profesoresState = useState<Array<{ id: number; nombre: string }>>([]);
  var profesores = profesoresState[0];
  var setProfesores = profesoresState[1];

  function loadValoraciones() {
    valoracionesApi
      .getAll()
      .then(function (r) { setItems(r.data); })
      .catch(function () {})
      .finally(function () { setLoading(false); });
  }

  useEffect(function () {
    loadValoraciones();
    asignaturasApi.getAll().then(function (r) { setAsignaturas(r.data); });
  }, []);

  // Cuando cambia la asignatura seleccionada, cargar sus profesores
  useEffect(function () {
    if (form.asignaturaId > 0) {
      var asig = asignaturas.find(function (a) { return a.id === form.asignaturaId; });
      if (asig && asig.profesorIds && asig.profesorIds.length > 0) {
        // Obtener nombres de profesores — usar endpoint de usuarios
        var profList: Array<{ id: number; nombre: string }> = [];
        asig.profesorIds.forEach(function (pid) {
          // Simple: usamos los datos disponibles
          profList.push({ id: pid, nombre: 'Profesor #' + pid });
        });
        setProfesores(profList);
      } else {
        setProfesores([]);
      }
    }
  }, [form.asignaturaId, asignaturas]);

  function handleCreate(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    valoracionesApi.create({
      puntuacion: form.puntuacion,
      comentario: form.comentario,
      puntosMejora: form.puntosMejora,
      profesorId: form.profesorId,
      asignaturaId: form.asignaturaId,
    })
      .then(function () {
        setShowForm(false);
        setForm({ puntuacion: 5, comentario: '', puntosMejora: '', profesorId: 0, asignaturaId: 0 });
        setFormError('');
        loadValoraciones();
      })
      .catch(function (err: any) {
        var msg = (err.response && err.response.data && err.response.data.message) || 'Error al enviar la valoracion';
        setFormError(msg);
      })
      .finally(function () { setSaving(false); });
  }

  function handleDelete(id: number) {
    if (!confirm('Eliminar esta valoracion?')) return;
    valoracionesApi.delete(id)
      .then(function () { setItems(function (prev) { return prev.filter(function (v) { return v.id !== id; }); }); })
      .catch(function () { alert('Error al eliminar'); });
  }

  function renderStars(n: number) {
    var stars = [];
    for (var i = 0; i < 5; i++) {
      stars.push(i < n ? '\u2605' : '\u2606');
    }
    return stars.join('');
  }

  function formatDate(d: string) {
    if (!d) return '';
    try { return new Date(d).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }); }
    catch (e) { return d; }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Valoraciones de Profesores</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Valoraciones anónimas realizadas por estudiantes matriculados</p>
        </div>
        {isEstudiante && (
          <button onClick={function () { setShowForm(!showForm); setFormError(''); }} className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-white hover:bg-sky-600 transition shadow-sm">
            {showForm ? 'Cancelar' : '+ Valorar profesor'}
          </button>
        )}
      </div>

      {showForm && isEstudiante && (
        <form onSubmit={handleCreate} className="mb-6 space-y-4 rounded-xl bg-white dark:bg-navy-950 p-6 shadow-sm border border-sky-100 dark:border-navy-900 transition-colors">
          <div className="flex items-center gap-2 rounded-lg bg-sky-50 dark:bg-sky-900/20 p-3 text-sm text-sky-700 dark:text-sky-400 border border-sky-100 dark:border-sky-900/50">
            <span className="text-lg">&#128274;</span>
            <span>Tu valoración es completamente <strong>anónima</strong>. Solo los estudiantes matriculados en la asignatura pueden valorar.</span>
          </div>

          {formError && (
            <div className="rounded-lg bg-red-50 dark:bg-red-900/30 p-3 text-sm text-red-700 dark:text-red-400 border border-red-200 dark:border-red-900/50">
              <strong>Error:</strong> {formError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Asignatura</label>
              <select value={form.asignaturaId} onChange={function (e) { setForm(Object.assign({}, form, { asignaturaId: Number(e.target.value), profesorId: 0 })); }} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors">
                <option value={0} disabled>Seleccionar asignatura...</option>
                {asignaturas.map(function (a) { return <option key={a.id} value={a.id}>{a.nombre}</option>; })}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Profesor</label>
              <select value={form.profesorId} onChange={function (e) { setForm(Object.assign({}, form, { profesorId: Number(e.target.value) })); }} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors disabled:opacity-50" disabled={profesores.length === 0}>
                <option value={0} disabled>{profesores.length === 0 ? 'Selecciona asignatura primero' : 'Seleccionar profesor...'}</option>
                {profesores.map(function (p) { return <option key={p.id} value={p.id}>{p.nombre}</option>; })}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Puntuación: <span className="text-amber-500 font-bold">{renderStars(form.puntuacion)}</span> ({form.puntuacion}/5)</label>
            <input type="range" min={1} max={5} value={form.puntuacion} onChange={function (e) { setForm(Object.assign({}, form, { puntuacion: Number(e.target.value) })); }} className="w-full accent-sky-500" />
            <div className="flex justify-between text-[10px] text-gray-400 uppercase font-bold tracking-wider">
              <span>Muy mejorable</span><span>Excelente</span>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Comentario</label>
            <textarea value={form.comentario} onChange={function (e) { setForm(Object.assign({}, form, { comentario: e.target.value })); }} rows={3} placeholder="Describe tu experiencia con este profesor de forma constructiva..." className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors" />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Puntos de mejora</label>
            <textarea value={form.puntosMejora} onChange={function (e) { setForm(Object.assign({}, form, { puntosMejora: e.target.value })); }} rows={3} placeholder="Sugiere aspectos concretos que el profesor podría mejorar (material, metodología, comunicación...)" className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors" />
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-amber-50 dark:bg-amber-900/20 p-3 text-xs text-amber-700 dark:text-amber-400 border border-amber-100 dark:border-amber-900/50">
            <span className="text-base">&#9888;&#65039;</span>
            <span>Los comentarios son moderados por un sistema de IA. No se permiten insultos, lenguaje ofensivo ni ataques personales. Las valoraciones deben ser constructivas.</span>
          </div>

          <button type="submit" disabled={saving} className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-bold text-white hover:bg-sky-600 disabled:opacity-50 transition shadow-sm">
            {saving ? 'Enviando...' : 'Enviar valoración anónima'}
          </button>
        </form>
      )}

      {loading ? (
        <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-500 border-t-transparent" /></div>
      ) : items.length === 0 ? (
        <p className="py-12 text-center text-gray-500 dark:text-gray-400">No hay valoraciones aún</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(function (v) {
            return (
              <div key={v.id} className="rounded-xl bg-white dark:bg-navy-950 p-5 shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
                <div className="mb-3 flex items-start justify-between">
                  <div>
                    <p className="font-bold text-navy-900 dark:text-white">{v.profesorNombre}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">{v.asignaturaNombre}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-lg text-amber-400">{renderStars(v.puntuacion)}</span>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase font-bold mt-1">{formatDate(v.fechaCreacion)}</p>
                  </div>
                </div>
                {v.comentario && <p className="mb-3 text-sm text-navy-900 dark:text-gray-300 leading-relaxed font-medium">"{v.comentario}"</p>}
                {v.puntosMejora && (
                  <div className="mb-4 rounded-lg bg-amber-50 dark:bg-amber-900/10 p-3 border border-amber-100 dark:border-amber-900/30">
                    <p className="text-[10px] font-bold text-amber-700 dark:text-amber-500 mb-1 uppercase tracking-tighter">Puntos de mejora:</p>
                    <p className="text-xs text-amber-600 dark:text-amber-400/80 italic">{v.puntosMejora}</p>
                  </div>
                )}
                <div className="flex items-center justify-between border-t border-gray-100 dark:border-navy-900 pt-3">
                  <p className="text-[10px] text-gray-400 dark:text-gray-500 italic uppercase font-bold tracking-widest">Valoración anónima</p>
                  {isAdmin && (
                    <button onClick={function () { handleDelete(v.id); }} className="rounded bg-red-50 dark:bg-red-900/30 px-2 py-1 text-[10px] font-bold text-red-600 dark:text-red-400 hover:bg-red-100 transition uppercase">Eliminar</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
