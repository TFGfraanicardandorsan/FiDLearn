import React, { useMemo } from 'react';
import type { AsistenciaRecord } from '../types';

export default function AsistenciaStats({ records = [] }: { records?: AsistenciaRecord[] }) {
  const stats = useMemo(() => {
    const total = records.length;
    const present = records.filter(function (record) { return record.estado === 'PRESENTE'; }).length;
    const absent = records.filter(function (record) { return record.estado === 'AUSENTE'; }).length;
    const tardanzas = records.filter(function (record) { return record.estado === 'TARDANZA'; }).length;
    return { total, present, absent, tardanzas };
  }, [records]);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <div className="rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-navy-900 transition-all bg-white dark:bg-navy-950">
        <p className="text-3xl font-black mb-1 text-navy-900 dark:text-white">{stats.total}</p>
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Sesiones Totales</p>
      </div>
      <div className="rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-navy-900 transition-all bg-green-50 dark:bg-green-900/20">
        <p className="text-3xl font-black mb-1 text-green-600 dark:text-green-400">{stats.present}</p>
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Asistencias</p>
      </div>
      <div className="rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-navy-900 transition-all bg-red-50 dark:bg-red-900/20">
        <p className="text-3xl font-black mb-1 text-red-600 dark:text-red-400">{stats.absent}</p>
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Faltas</p>
      </div>
      <div className="rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-navy-900 transition-all bg-amber-50 dark:bg-amber-900/20">
        <p className="text-3xl font-black mb-1 text-amber-600 dark:text-amber-400">{stats.tardanzas}</p>
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Tardanzas</p>
      </div>
    </div>
  );
}
