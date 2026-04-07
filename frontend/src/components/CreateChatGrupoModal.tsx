import { useState, useEffect } from 'react';
import { asignaturasApi, chatGruposApi } from '../api/endpoints';
import type { Asignatura, CreateChatGrupo, Usuario } from '../types';

interface UserInfo {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
}

export default function CreateChatGrupoModal({ 
  onClose, 
  onSuccess 
}: { 
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [asignaturas, setAsignaturas] = useState<Asignatura[]>([]);
  const [selectedAsignaturaId, setSelectedAsignaturaId] = useState<number | ''>('');
  const [nombreGrupo, setNombreGrupo] = useState('');
  
  // List of students/teachers we can invite
  const [usuariosDisponibles, setUsuariosDisponibles] = useState<UserInfo[]>([]);
  const [selectedMiembros, setSelectedMiembros] = useState<Set<number>>(new Set());
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    asignaturasApi.getAll().then(res => setAsignaturas(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedAsignaturaId) {
      setUsuariosDisponibles([]);
      return;
    }
    asignaturasApi.getById(Number(selectedAsignaturaId)).then(() => {
      // Collect students and professors to let the creator choose who to add
      // The API doesn't return full user details in but we assume it contains the IDs
      // Wait, `asignaturasApi.getById` returns `profesorIds` and `estudianteIds`
      // We might need to fetch `usuariosApi.getAll()` or we can just fetch all users and filter
    }).catch(() => {});
  }, [selectedAsignaturaId]);

  // Alternative approach: load ALL users and let frontend filter if we have all data.
  const [allUsers, setAllUsers] = useState<Usuario[]>([]);
  useEffect(() => {
    import('../api/endpoints').then(({ usuariosApi }) => {
      usuariosApi.getAll().then(res => setAllUsers(res.data)).catch(() => {});
    });
  }, []);

  useEffect(() => {
    if (!selectedAsignaturaId) {
      setUsuariosDisponibles([]);
      return;
    }
    const asignatura = asignaturas.find(a => a.id === Number(selectedAsignaturaId));
    if (asignatura) {
      const availableIds = [...asignatura.estudianteIds, ...asignatura.profesorIds];
      const availableUsers = allUsers.filter(u => availableIds.includes(u.id));
      setUsuariosDisponibles(availableUsers.map(u => ({
        id: u.id,
        nombre: u.nombre,
        apellido: u.apellido,
        email: u.email
      })));
      setSelectedMiembros(new Set());
    }
  }, [selectedAsignaturaId, asignaturas, allUsers]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!nombreGrupo) return setError('El nombre es obligatorio');
    if (!selectedAsignaturaId) return setError('La asignatura es obligatoria');
    if (selectedMiembros.size === 0) return setError('Selecciona al menos un miembro');

    setLoading(true);
    try {
      const data: CreateChatGrupo = {
        nombre: nombreGrupo,
        asignaturaId: Number(selectedAsignaturaId),
        miembroIds: Array.from(selectedMiembros)
      };
      await chatGruposApi.crearGrupo(data);
      onSuccess();
    } catch (err: any) {
      setError('Error al crear el grupo: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const toggleMember = (id: number) => {
    const next = new Set(selectedMiembros);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedMiembros(next);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl max-w-lg w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Crear Grupo de Chat</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">{error}</div>}

          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">Nombre del grupo *</label>
            <input 
              type="text" 
              value={nombreGrupo} 
              onChange={e => setNombreGrupo(e.target.value)} 
              required
              className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-indigo-500" 
              placeholder="Ej. Estudio Álgebra"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">Asignatura *</label>
            <select
              value={selectedAsignaturaId}
              onChange={e => setSelectedAsignaturaId(e.target.value ? Number(e.target.value) : '')}
              required
              className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">-- Selecciona una asignatura --</option>
              {asignaturas.map(a => (
                <option key={a.id} value={a.id}>{a.nombre}</option>
              ))}
            </select>
          </div>

          {selectedAsignaturaId && (
            <div>
              <label className="block text-sm font-medium mb-2 dark:text-gray-300">
                Seleccionar miembros ({usuariosDisponibles.length} disponibles)
              </label>
              <div className="border border-gray-200 dark:border-gray-700 rounded-lg max-h-48 overflow-y-auto">
                {usuariosDisponibles.length === 0 ? (
                  <p className="p-3 text-sm text-gray-500">No hay más usuarios en esta asignatura.</p>
                ) : (
                  usuariosDisponibles.map(u => (
                    <div key={u.id} className="flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700 border-b border-gray-100 dark:border-gray-700 last:border-0 cursor-pointer" onClick={() => toggleMember(u.id)}>
                      <input 
                        type="checkbox" 
                        checked={selectedMiembros.has(u.id)}
                        onChange={() => {}}
                        className="w-4 h-4 text-indigo-600 rounded"
                      />
                      <div>
                        <div className="font-medium text-sm dark:text-white">{u.nombre} {u.apellido}</div>
                        <div className="text-xs text-gray-500">{u.email}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </form>

        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3 bg-gray-50 dark:bg-gray-900/50">
          <button 
            type="button" 
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 font-medium"
          >
            Cancelar
          </button>
          <button 
            type="button" 
            onClick={handleSubmit}
            disabled={loading}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium disabled:opacity-50"
          >
            {loading ? 'Creando...' : 'Crear Grupo'}
          </button>
        </div>
      </div>
    </div>
  );
}
