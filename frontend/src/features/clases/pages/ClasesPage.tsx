import { useState, type FormEvent } from 'react';
import { useClases } from '../hooks/useClases';
import ClasesGrid from '../components/ClasesGrid';

export default function ClasesPage() {
  const { items, loading, usuarios, asignaturas, createClass, saving } = useClases();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ horaComienzo: '', horaFin: '', alumnoId: 0, profesorId: 0, asignaturaId: 0 });

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await createClass(form);
      setShowForm(false);
    } catch (err) {
      console.error('Error creando clase:', err);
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

      {showForm && (
        <form onSubmit={handleCreate} className="mb-6 space-y-4 rounded-xl bg-white dark:bg-navy-950 p-6 shadow-sm border border-gray-200 dark:border-navy-900 transition-colors">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Hora inicio</label>
              <input type="datetime-local" value={form.horaComienzo} onChange={(e) => setForm({ ...form, horaComienzo: e.target.value })} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Hora fin</label>
              <input type="datetime-local" value={form.horaFin} onChange={(e) => setForm({ ...form, horaFin: e.target.value })} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Alumno</label>
              <select value={form.alumnoId} onChange={(e) => setForm({ ...form, alumnoId: Number(e.target.value) })} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors">
                <option value={0} disabled>Seleccionar...</option>
                {usuarios.map((u) => (
                  <option key={u.id} value={u.id}>{u.nombre} {u.apellido}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Profesor</label>
              <select value={form.profesorId} onChange={(e) => setForm({ ...form, profesorId: Number(e.target.value) })} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors">
                <option value={0} disabled>Seleccionar...</option>
                {usuarios.map((u) => (
                  <option key={u.id} value={u.id}>{u.nombre} {u.apellido}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Asignatura</label>
              <select value={form.asignaturaId} onChange={(e) => setForm({ ...form, asignaturaId: Number(e.target.value) })} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors">
                <option value={0} disabled>Seleccionar...</option>
                {asignaturas.map((a) => (
                  <option key={a.id} value={a.id}>{a.nombre}</option>
                ))}
              </select>
            </div>
          </div>
          <button type="submit" disabled={saving} className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-bold text-white hover:bg-sky-600 disabled:opacity-50 transition shadow-sm">
            {saving ? 'Creando...' : 'Crear clase'}
          </button>
        </form>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-500 border-t-transparent" />
        </div>
      ) : (
        <ClasesGrid items={items} />
      )}
    </div>
  );
}
