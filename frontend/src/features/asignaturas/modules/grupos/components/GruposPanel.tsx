import { useAsignaturaGrupos } from '../hooks/useAsignaturaGrupos';

type Props = {
  asignaturaId: number;
  canManageContent: boolean;
  meId: number;
  isEstudiante: boolean;
};

export default function GruposPanel({ asignaturaId, canManageContent, meId, isEstudiante }: Props) {
    const { grupos, loadGrupos, showGrupoForm, setShowGrupoForm, grupoForm, setGrupoForm,
    handleCreateGrupo, handleSelfEnrol, handleSelfUnenrol, handleToggleInscribible, handleDeleteGrupo } = useAsignaturaGrupos(asignaturaId);

  return (
    <div className="animate-in fade-in duration-300">

      {/* HEADER */}
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-xl font-bold text-navy-900 dark:text-white">
          Grupos de trabajo
        </h3>

        {canManageContent && (
          <button
            onClick={() => setShowGrupoForm(!showGrupoForm)}
            className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-bold text-white"
          >
            {showGrupoForm ? 'Cancelar' : '+ Nuevo grupo'}
          </button>
        )}
      </div>

      {/* FORM */}
      {showGrupoForm && (
        <form onSubmit={handleCreateGrupo} className="mb-8 space-y-4">
          <input
            type="text"
            value={grupoForm.nombre}
            onChange={(e) =>
              setGrupoForm({ ...grupoForm, nombre: e.target.value })
            }
            placeholder="Nombre del grupo"
            required
          />

          <select
            value={grupoForm.tipo}
            onChange={(e) =>
              setGrupoForm({ ...grupoForm, tipo: e.target.value })
            }
          >
            <option value="TEORIA">Teoría</option>
            <option value="PRACTICA">Práctica</option>
          </select>

          <label>
            <input
              type="checkbox"
              checked={grupoForm.inscribible}
              onChange={(e) =>
                setGrupoForm({
                  ...grupoForm,
                  inscribible: e.target.checked
                })
              }
            />
            Autoinscripción
          </label>

          <button type="submit">Crear grupo</button>
        </form>
      )}

      {/* EMPTY STATE */}
      {grupos.length === 0 ? (
        <p>No hay grupos</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">

          {grupos.map((g) => {
            const isMember =
              meId !== null &&
              g.miembroIds?.includes(meId);

            return (
              <div key={g.id} className="rounded-xl border p-4">

                <h4>{g.nombre}</h4>

                {/* ESTUDIANTE ACTIONS */}
                {isEstudiante && g.inscribible && !isMember && (
                  <button onClick={() => handleSelfEnrol(g.id, loadGrupos)}>
                    Unirme
                  </button>
                )}

                {isEstudiante && isMember && (
                  <button onClick={() => handleSelfUnenrol(g.id, loadGrupos)}>
                    Abandonar
                  </button>
                )}

                {/* PROFESOR/ADMIN ACTIONS */}
                {canManageContent && (
                  <div className="flex gap-2">

                    <button onClick={() => handleToggleInscribible(g.id, loadGrupos)}>
                      Toggle inscripción
                    </button>

                    <button onClick={() => handleDeleteGrupo(g.id, loadGrupos)}>
                      Eliminar
                    </button>

                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}