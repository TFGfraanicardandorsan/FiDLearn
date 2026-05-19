import { useMemo } from 'react';
import AsistenciaStats from './AsistenciaStats';
import AsistenciaTable from './AsistenciaTable';
import { useAsistencia } from '../hooks/useAsistencia';

type AsistenciaPanelProps = {
  asignaturaId: number;
  canManageContent: boolean;
  isEstudiante: boolean;
  meId: number | null;
  estudianteIds?: number[];
};

const ESTADOS = ['PRESENTE', 'AUSENTE', 'TARDANZA', 'JUSTIFICADO'] as const;

const ESTADO_CONFIG: Record<string, { color: string; label: string }> = {
  PRESENTE: { color: 'bg-green-500 shadow-green-500/20', label: 'Presente' },
  AUSENTE: { color: 'bg-red-500 shadow-red-500/20', label: 'Ausente' },
  TARDANZA: { color: 'bg-amber-500 shadow-amber-500/20', label: 'Tarde' },
  JUSTIFICADO: { color: 'bg-sky-500 shadow-sky-500/20', label: 'Justificado' },
};

export default function AsistenciaPanel({ asignaturaId, canManageContent, isEstudiante, meId, estudianteIds = [] }: AsistenciaPanelProps) {
  const { records, loading, fecha, setFecha, registrar } = useAsistencia(asignaturaId);

  const studentRecords = useMemo(function () {
    return records.filter(function (record) { return record.estudianteId === meId; });
  }, [records, meId]);

  function handleRegistrarAsistencia(estudianteId: number, estado: string) {
    registrar({ estudianteId: estudianteId, asignaturaId: asignaturaId, fecha: fecha, estado: estado, observacion: '' }).catch(function () { });
  }

  return (
    <div className="animate-in fade-in duration-300">
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-navy-900 dark:text-white">Panel de Asistencia</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium">Registro cronológico de participación en clase</p>
        </div>
        {canManageContent && (
          <div className="flex items-center gap-3 bg-white dark:bg-navy-950 p-2 rounded-xl shadow-sm border border-gray-100 dark:border-navy-900">
            <label className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest pl-2">Fecha de Sesión</label>
            <input type="date" value={fecha} onChange={function (e) { setFecha(e.target.value); }} className="rounded-lg border-none bg-navy-50 dark:bg-navy-900 px-3 py-1.5 text-sm font-bold text-navy-900 dark:text-white focus:ring-2 focus:ring-sky-500" />
          </div>
        )}
      </div>

      {loading ? (
        <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
          <div className="text-4xl mb-4 opacity-30">⏳</div>
          <p className="text-gray-500 dark:text-gray-400 font-medium">Cargando asistencia...</p>
        </div>
      ) : canManageContent && estudianteIds.length > 0 ? (
        <div>
          <div className="rounded-2xl bg-white dark:bg-navy-950 shadow-lg border border-gray-100 dark:border-navy-900 overflow-hidden transition-colors mb-4">
            <table className="w-full divide-y divide-gray-200 dark:divide-navy-900">
              <thead className="bg-navy-50 dark:bg-navy-900/50">
                <tr>
                  <th className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Estudiante</th>
                  <th className="px-6 py-4 text-center text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Control de Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-navy-900">
                {estudianteIds.map(function (estId) {
                  const registro = records.find(function (record) { return record.estudianteId === estId && record.fecha === fecha; });
                  const estadoActual = registro ? registro.estado : '';
                  return (
                    <tr key={estId} className="hover:bg-sky-50/30 dark:hover:bg-sky-900/10 transition-colors">
                      <td className="px-6 py-4 text-sm font-bold text-navy-900 dark:text-white">{registro ? registro.estudianteNombre : 'Estudiante #' + estId}</td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center gap-1.5">
                          {ESTADOS.map(function (estado) {
                            const isActive = estadoActual === estado;
                            return (
                              <button key={estado} onClick={function () { handleRegistrarAsistencia(estId, estado); }} className={'h-8 min-w-[32px] md:px-3 text-[10px] font-bold rounded-lg transition-all ' + (isActive ? ESTADO_CONFIG[estado].color + ' text-white shadow-lg' : 'bg-gray-100 dark:bg-navy-900 text-gray-400 dark:text-gray-500 hover:bg-gray-200 dark:hover:bg-navy-800')} title={ESTADO_CONFIG[estado].label}>
                                <span className="md:hidden">{ESTADO_CONFIG[estado].label[0]}</span>
                                <span className="hidden md:inline">{ESTADO_CONFIG[estado].label}</span>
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

        </div>
      ) : isEstudiante ? (
        <div className="animate-in fade-in duration-500">
          <div className="mb-6">
            <AsistenciaStats records={studentRecords} />
          </div>
          {studentRecords.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
              <div className="text-4xl mb-4 opacity-30">📅</div>
              <p className="text-gray-500 dark:text-gray-400 font-medium">Tu historial de asistencia está vacío por ahora</p>
            </div>
          ) : (
            <div>
              <AsistenciaTable records={studentRecords} />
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
  );
}