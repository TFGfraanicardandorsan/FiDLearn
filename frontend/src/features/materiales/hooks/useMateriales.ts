import { useEffect, useState } from 'react';
import { asignaturasApi } from '../../asignaturas/api/asignaturas';
import type { Asignatura } from '../../asignaturas/types';
import type { Material } from '../types';
import { materialesApi } from '../api/materiales';
import type { MaterialUpsertPayload } from '../types';

export function useMateriales() {
  const [materiales, setMateriales] = useState<Material[]>([]);
  const [asignaturas, setAsignaturas] = useState<Asignatura[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [matRes, asigRes] = await Promise.all([
        materialesApi.getMisMateriales(),
        asignaturasApi.getAll(),
      ]);
      setMateriales(matRes.data);
      setAsignaturas(asigRes.data);
    } catch {
      // Keep existing UX: fail silently on initial load.
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const saveMaterial = async (payload: MaterialUpsertPayload, editId: number | null) => {
    if (editId) {
      await materialesApi.update(editId, payload);
    } else {
      await materialesApi.create(payload);
    }
    await load();
  };

  const deleteMaterial = async (id: number) => {
    await materialesApi.delete(id);
    await load();
  };

  return { materiales, asignaturas, loading, saveMaterial, deleteMaterial, reloadMateriales: load };
}
