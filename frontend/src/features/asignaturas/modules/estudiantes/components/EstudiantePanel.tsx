import type { FormEvent } from 'react';
import type { Asignatura } from '../../../types';
import { useAsignaturaEstudiantes } from '../hooks/useAsignaturaEstudiantes';

type Props = {
  asignaturaId: number;
  asignatura: Asignatura | null;
  setAsignatura: (a: Asignatura) => void;

};

export default function EstudiantePanel({ asignaturaId, asignatura, setAsignatura }: Props) {
  
  const { estudiantesList, selectedEstudianteId,setSelectedEstudianteId,setCsvFile, savingCsv, 
    addEstudiante,removeEstudiante, importCsv } = useAsignaturaEstudiantes(asignaturaId);

  async function handleAddEstudiante(e: FormEvent) {
    e.preventDefault();

    const data = await addEstudiante();
    if (data) setAsignatura(data);
  }

  async function handleRemoveEstudiante(estudianteId: number) {
    if (!confirm('¿Deseas desmatricular a este estudiante?')) return;

    const data = await removeEstudiante(estudianteId);
    if (data) setAsignatura(data);
  }

  async function handleImportCsv(e: FormEvent) {
    e.preventDefault();

    const data = await importCsv();
    if (data) {
      setAsignatura(data);
      alert('Estudiantes importados correctamente');
    }
  }

  return (
    <div className="animate-in fade-in duration-300 space-y-8">

      {/* HEADER */}
      <div className="mb-6">
        <h3 className="text-xl font-bold text-navy-900 dark:text-white">
          Gestión de Matriculación
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium">
          Control de acceso y listado de alumnos inscritos
        </p>
      </div>

      {/* FORMS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

        {/* ADD SINGLE */}
        <form
          onSubmit={handleAddEstudiante}
          className="rounded-2xl bg-white dark:bg-navy-950 p-8 shadow-lg border border-gray-100 dark:border-navy-900 flex flex-col gap-6"
        >
          <h4 className="font-bold text-navy-900 dark:text-white">
            Añadir Individualmente
          </h4>

          <select
            value={selectedEstudianteId}
            onChange={(e) => setSelectedEstudianteId(Number(e.target.value))}
            required
            className="w-full rounded-lg border px-3 py-2 font-bold"
          >
            <option value="">Seleccionar estudiante...</option>

            {estudiantesList
              .filter((e) =>
                !asignatura?.estudianteIds?.includes(e.id)
              )
              .map((est) => (
                <option key={est.id} value={est.id}>
                  {est.nombre} {est.apellido} ({est.email})
                </option>
              ))}
          </select>

          <button className="rounded-xl bg-sky-500 px-6 py-2.5 text-white font-bold">
            Confirmar matrícula
          </button>
        </form>

        {/* CSV */}
        <form
          onSubmit={handleImportCsv}
          className="rounded-2xl bg-white dark:bg-navy-950 p-8 shadow-lg border border-gray-100 dark:border-navy-900 flex flex-col gap-6"
        >
          <h4 className="font-bold text-navy-900 dark:text-white">
            Importación masiva (CSV)
          </h4>

          <input
            type="file"
            accept=".csv"
            onChange={(e) =>
              setCsvFile(e.target.files ? e.target.files[0] : null)
            }
          />

          <button
            disabled={savingCsv}
            className="rounded-xl bg-teal-500 px-6 py-2.5 text-white font-bold disabled:opacity-50"
          >
            {savingCsv ? 'Procesando...' : 'Importar CSV'}
          </button>
        </form>
      </div>

      {/* LIST */}
      <div className="rounded-2xl bg-white dark:bg-navy-950 shadow-lg border overflow-hidden">
        <div className="p-6 border-b flex justify-between">
          <h4 className="font-bold uppercase text-sm">
            Estudiantes matriculados
          </h4>

          <span className="bg-sky-500 text-white text-xs px-3 py-1 rounded-full">
            {asignatura?.estudianteIds?.length || 0}
          </span>
        </div>

        {!asignatura?.estudianteIds?.length ? (
          <div className="p-12 text-center text-gray-400">
            No hay estudiantes matriculados
          </div>
        ) : (
          <ul className="divide-y">
            {asignatura.estudianteIds.map((id) => {
              const est = estudiantesList.find((u) => u.id === id);

              return (
                <li
                  key={id}
                  className="px-6 py-4 flex justify-between items-center"
                >
                  <div>
                    <p className="font-bold">
                      {est ? `${est.nombre} ${est.apellido}` : `ID: ${id}`}
                    </p>
                    {est && <p className="text-xs">{est.email}</p>}
                  </div>

                  <button
                    onClick={() => handleRemoveEstudiante(id)}
                    className="text-red-500 text-xs font-bold"
                  >
                    Baja
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}