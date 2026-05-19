import { useCallback, useEffect, useState } from 'react';
import { tareasApi } from '../api/tareas';
import type { Tarea } from '../types';

export function useTareas(asignaturaId?: number) {
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Tarea | null>(null);

  const load = useCallback(() => {
    if (!asignaturaId) return;
    setLoading(true);
    tareasApi.getByAsignatura(asignaturaId).then(function (r: any) { setTareas(r.data); }).catch(function () { }).finally(function () { setLoading(false); });
  }, [asignaturaId]);

  useEffect(function () { load(); }, [asignaturaId, load]);

  const crear = useCallback(async function (payload: Partial<Tarea>) {
    return tareasApi.create(payload).then(function (r: any) { load(); return r; });
  }, [load]);

  const getById = useCallback(async function (id: number) {
    return tareasApi.getById(id).then(function (r: any) { setSelected(r.data); return r; });
  }, []);

  return { tareas, loading, selected, setSelected, load, crear, getById } as const;
}
