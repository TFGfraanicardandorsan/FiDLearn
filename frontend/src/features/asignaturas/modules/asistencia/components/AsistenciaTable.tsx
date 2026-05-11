import React from 'react';
import type { AsistenciaRecord } from '../types';

type AsistenciaTableProps = {
  records?: AsistenciaRecord[];
  variant?: 'historial' | 'simple';
};

export default function AsistenciaTable({ records = [], variant = 'historial' }: AsistenciaTableProps) {
  if (variant === 'simple') {
    return (
      <div className="overflow-auto">
        <table className="w-full table-auto text-sm">
          <thead>
            <tr>
              <th className="text-left">Estudiante</th>
              <th className="text-left">Fecha</th>
              <th className="text-left">Estado</th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <tr key={record.id}>
                <td>{record.estudianteNombre || record.estudianteId}</td>
                <td>{record.fecha}</td>
                <td>{record.estado}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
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
          {records.map((record) => {
            const config: Record<string, string> = {
              PRESENTE: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
              AUSENTE: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
              TARDANZA: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
              JUSTIFICADO: 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400',
            };

            return (
              <tr key={record.id} className="hover:bg-sky-50/30 dark:hover:bg-sky-900/10 transition-colors">
                <td className="px-6 py-4 text-sm font-bold text-navy-900 dark:text-white">{record.fecha}</td>
                <td className="px-6 py-4">
                  <span className={'rounded-lg px-3 py-1 text-[10px] font-bold uppercase tracking-wider ' + (config[record.estado] || '')}>{record.estado}</span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400 italic">{record.observacion || <span className="opacity-30">-</span>}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
