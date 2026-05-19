import { useState } from 'react';
import { useAuth } from '../../auth/context/AuthContext';
import { useGrados } from '../hooks/useGrados';
import GradoModal from '../components/GradoModal';
import AsignaturaModal from '../../../features/asignaturas/components/AsignaturaModal';
import ImportarCSV from '../components/ImportarCSV';
import type { Grado } from '../types';
import { asignaturasApi } from '../../asignaturas/api/asignaturas';

export default function GradosPage() {
  const { grados, asignaturas, editGrado, selected, saveLoading, createGrado, openEdit, toggleAsignatura, saveEdit, deleteSelected, setEditGrado, loadGrados } = useGrados();
  const [showGradoModal, setShowGradoModal] = useState(false);
  const [showAsignaturaModal, setShowAsignaturaModal] = useState<{ open: boolean; grado: Grado | null }>({ open: false, grado: null });
  const [singleSelector, setSingleSelector] = useState(false);
  const auth = useAuth();
  const isAdmin = !!(auth.user && auth.user.role === 'ROLE_ADMIN');

  const handleCreateGrado = async (data: any) => {
    try {
      await createGrado(data);
      setShowGradoModal(false);
    } catch {
      alert('Error al crear grado');
    }
  };

  const handleDeleteSelected = async () => {
    if (selected.size === 0) {
      alert('No hay asignaturas seleccionadas para eliminar.');
      return;
    }
    if (!confirm('¿Eliminar todas las asignaturas seleccionadas? Esta acción no se puede deshacer.')) return;
    if (singleSelector) setSingleSelector(false);
    const ids = Array.from(selected);
    try {
      const { succeeded, failed } = await deleteSelected(ids);
      alert(`Eliminadas: ${succeeded}. Fallidas: ${failed}`);
    } catch {
      alert('Error al eliminar asignaturas');
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-navy-900 dark:text-white mb-4">Grados universitarios</h2>
      <div className="mb-4 flex gap-2">
        <button onClick={() => setShowGradoModal(true)} className="bg-sky-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-sky-600 transition shadow-sm flex items-center gap-2">
          <span role="img" aria-label="Grado">
            🎓
          </span>{' '}
          Nuevo grado
        </button>
      </div>
      {/* Importar CSV */}
        {isAdmin && (
            <div className="mb-4">
                <ImportarCSV></ImportarCSV>    
            </div>
        )}
      <div className="bg-white dark:bg-navy-950 rounded-xl shadow-sm border border-gray-200 dark:border-navy-900 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-navy-900">
          <thead className="bg-gray-50 dark:bg-navy-900/50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Nombre</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Curso académico</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Centro</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Asignaturas</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Acciones</th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-navy-950 divide-y divide-gray-200 dark:divide-navy-900">
            {grados.map((g) => (
              <tr key={g.id} className="hover:bg-gray-50 dark:hover:bg-navy-900/30 transition">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-navy-900 dark:text-white">{g.nombre}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{g.cursoAcademico}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{g.centroImparticion || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{g.asignaturaIds?.length ?? 0}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm flex gap-3 font-medium">
                  <button className="text-sky-600 hover:text-sky-700 dark:text-sky-400 dark:hover:text-sky-300 transition" onClick={() => setShowAsignaturaModal({ open: true, grado: g })}>
                    Nueva asignatura
                  </button>
                  <button className="text-navy-700 hover:text-navy-900 dark:text-gray-400 dark:hover:text-white transition" onClick={() => openEdit(g)}>
                    Editar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showGradoModal && <GradoModal open={showGradoModal} onClose={() => setShowGradoModal(false)} onSubmit={handleCreateGrado} />}

      {showAsignaturaModal.open && showAsignaturaModal.grado && (
        <AsignaturaModal
          open={showAsignaturaModal.open}
          onClose={() => setShowAsignaturaModal({ open: false, grado: null })}
          grado={showAsignaturaModal.grado}
          onSubmit={(data) => {
            asignaturasApi.create(data).then(() => {
              setShowAsignaturaModal({ open: false, grado: null });
              loadGrados();
            });
          }}
        />
      )}

      {editGrado && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-navy-950 rounded-2xl shadow-2xl w-full max-w-2xl p-6 border border-gray-200 dark:border-navy-900" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-semibold text-navy-900 dark:text-white">Asignaturas para {editGrado.nombre}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Selecciona las asignaturas asociadas a este grado. Puedes eliminar individualmente las asignaturas.</p>
              </div>
            </div>

            <div className="max-h-72 overflow-y-auto mb-4 space-y-2">
              {asignaturas.map((a) => (
                <div key={a.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-navy-900 transition">
                  <label className="flex items-center gap-3 flex-1 cursor-pointer">
                    {singleSelector ? (
                      <input type="radio" name={`asig-single-${editGrado.id}`} checked={selected.has(a.id)} onChange={() => toggleAsignatura(a.id)} className="mr-2 text-sky-500 focus:ring-sky-500" />
                    ) : (
                      <input type="checkbox" checked={selected.has(a.id)} onChange={() => toggleAsignatura(a.id)} className="mr-2 rounded text-sky-500 focus:ring-sky-500" />
                    )}
                    <div>
                      <div className="text-sm font-medium text-navy-900 dark:text-gray-100">{a.nombre}</div>
                      {a.siglas && <div className="text-xs text-gray-500 dark:text-gray-400">{a.siglas}</div>}
                    </div>
                  </label>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center gap-3">
              <div>
                <button
                  onClick={handleDeleteSelected}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 disabled:opacity-50"
                  disabled={saveLoading || selected.size === 0}
                >
                  Eliminar seleccionadas
                </button>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setEditGrado(null)} className="px-4 py-2 border border-gray-300 dark:border-navy-900 rounded-lg text-sm text-navy-900 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-navy-900 transition" disabled={saveLoading}>
                  Cancelar
                </button>
                <button onClick={saveEdit} className="px-4 py-2 bg-sky-500 text-white rounded-lg text-sm font-medium hover:bg-sky-600 transition shadow-sm" disabled={saveLoading}>
                  Guardar cambios
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
