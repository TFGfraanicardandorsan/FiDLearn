import { useEffect, useState, type FormEvent } from 'react';
import { clasesApi, asignaturasApi } from '../api/endpoints';
import type { Clase, Asignatura } from '../types';
import { usuariosApi } from '../features/auth/api/endpointsApi';
import type {Usuario} from '../features/auth/types';

export default function ClasesPage() {
  const [items, setItems] = useState<Clase[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [asignaturas, setAsignaturas] = useState<Asignatura[]>([]);
  const [form, setForm] = useState({
    horaComienzo: '',
    horaFin: '',
    alumnoId: 0,
    profesorId: 0,
    asignaturaId: 0,
  });
  const [saving, setSaving] = useState(false);

  const loadClases = () => {
    clasesApi
      .getAll()
      .then((r) => setItems(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadClases();
    Promise.all([
      usuariosApi.getAll(),
      asignaturasApi.getAll(),
    ]).then(([u, a]) => {
      setUsuarios(u.data);
      setAsignaturas(a.data);
    });
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await clasesApi.create(form);
      setShowForm(false);
      loadClases();
    } catch {
      alert('Error al crear clase');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Clases</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-white hover:bg-sky-600 transition shadow-sm"
        >
          {showForm ? 'Cancelar' : '+ Nueva clase'}
        </button>
      </div>

      {/* Create form */}
      {showForm && (
        <form onSubmit={handleCreate} className="mb-6 space-y-4 rounded-xl bg-white dark:bg-navy-950 p-6 shadow-sm border border-gray-200 dark:border-navy-900 transition-colors">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Hora inicio</label>
              <input
                type="datetime-local"
                value={form.horaComienzo}
                onChange={(e) => setForm({ ...form, horaComienzo: e.target.value })}
                required
                className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Hora fin</label>
              <input
                type="datetime-local"
                value={form.horaFin}
                onChange={(e) => setForm({ ...form, horaFin: e.target.value })}
                required
                className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Alumno</label>
              <select
                value={form.alumnoId}
                onChange={(e) => setForm({ ...form, alumnoId: Number(e.target.value) })}
                required
                className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors"
              >
                <option value={0} disabled>Seleccionar...</option>
                {usuarios.map((u) => (
                  <option key={u.id} value={u.id}>{u.nombre} {u.apellido}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Profesor</label>
              <select
                value={form.profesorId}
                onChange={(e) => setForm({ ...form, profesorId: Number(e.target.value) })}
                required
                className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors"
              >
                <option value={0} disabled>Seleccionar...</option>
                {usuarios.map((u) => (
                  <option key={u.id} value={u.id}>{u.nombre} {u.apellido}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Asignatura</label>
              <select
                value={form.asignaturaId}
                onChange={(e) => setForm({ ...form, asignaturaId: Number(e.target.value) })}
                required
                className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors"
              >
                <option value={0} disabled>Seleccionar...</option>
                {asignaturas.map((a) => (
                  <option key={a.id} value={a.id}>{a.nombre}</option>
                ))}
              </select>
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-bold text-white hover:bg-sky-600 disabled:opacity-50 transition shadow-sm"
          >
            {saving ? 'Creando...' : 'Crear clase'}
          </button>
        </form>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-500 border-t-transparent" />
        </div>
      ) : items.length === 0 ? (
        <p className="py-12 text-center text-gray-500 dark:text-gray-400">No hay clases registradas</p>
      ) : (
        <div className="overflow-hidden rounded-xl bg-white dark:bg-navy-950 shadow-sm border border-gray-200 dark:border-navy-900 transition-colors">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-navy-900">
            <thead className="bg-gray-50 dark:bg-navy-900/50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Asignatura</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Profesor</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Estudiante</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Horario</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-navy-900">
              {items.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-navy-900 transition-colors">
                  <td className="px-4 py-3 text-sm font-medium text-navy-900 dark:text-white">{c.asignaturaNombre}</td>
                  <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">{c.profesorNombre}</td>
                  <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">{c.alumnoNombre}</td>
                  <td className="px-4 py-3 text-xs text-gray-400 font-mono tracking-tighter">{c.horaComienzo} — {c.horaFin}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
