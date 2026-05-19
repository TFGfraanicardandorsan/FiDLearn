import { useCallback, useEffect, useState } from 'react';
import { asistenciaApi } from '../api/asistencia';
import type { AsistenciaRecord } from '../types';

export function useAsistencia(asignaturaId?: number) {
  const [records, setRecords] = useState<AsistenciaRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [fecha, setFecha] = useState<string>(new Date().toISOString().split('T')[0]);

  const load = useCallback(() => {
    if (!asignaturaId) return;
    setLoading(true);
    asistenciaApi.getByAsignatura(asignaturaId)
      .then(function (r: any) { setRecords(r.data); })
      .catch(function () { })
      .finally(function () { setLoading(false); });
  }, [asignaturaId]);

  useEffect(() => { load(); }, [asignaturaId, load]);

  const registrar = useCallback((payload: Partial<AsistenciaRecord>) => {
    return asistenciaApi.registrar(payload).then(function (r: any) {
      load();
      return r;
    });
  }, [load]);

  return { records, loading, fecha, setFecha, load, registrar } as const;
}
