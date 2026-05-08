import { useAuth } from '../../auth/context/AuthContext';
import useValoraciones from '../hooks/useValoraciones';
import ValoracionForm from '../components/ValoracionForm';
import ValoracionCard from '../components/ValoracionCard';

export default function ValoracionesPage() {
  const auth = useAuth();
  const user = auth.user;
  const isEstudiante = user && user.role === 'ROLE_ESTUDIANTE';
  const isAdmin = user && user.role === 'ROLE_ADMIN';

  const { items, loading, showForm, setShowForm,asignaturas,
    form,setForm,saving,formError,profesores,
    handleCreate,handleDelete } = useValoraciones();

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Valoraciones de Profesores</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Valoraciones anónimas realizadas por estudiantes matriculados</p>
        </div>
        {isEstudiante && (
          <button onClick={() => { setShowForm(!showForm); }} className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-white hover:bg-sky-600 transition shadow-sm">
            {showForm ? 'Cancelar' : '+ Valorar profesor'}
          </button>
        )}
      </div>

      {showForm && isEstudiante && (
        <ValoracionForm
          form={form}
          setForm={setForm}
          asignaturas={asignaturas}
          profesores={profesores}
          saving={saving}
          formError={formError}
          onSubmit={handleCreate}
          onCancel={() => setShowForm(false)}
        />
      )}

      {loading ? (
        <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-500 border-t-transparent" /></div>
      ) : items.length === 0 ? (
        <p className="py-12 text-center text-gray-500 dark:text-gray-400">No hay valoraciones aún</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((v) => (
            <ValoracionCard key={v.id} valoracion={v} isAdmin={!!isAdmin} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
