import { useEffect, useState } from 'react';
import type { Asignatura } from '../../asignaturas/types';
import { asignaturasApi } from '../../asignaturas/api/asignaturas';
import type { Grado } from '../types';
import { gradosApi } from '../api/grados';

export function useGrados() {
  const [grados, setGrados] = useState<Grado[]>([]);
  const [asignaturas, setAsignaturas] = useState<Asignatura[]>([]);
  const [editGrado, setEditGrado] = useState<Grado | null>(null);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [saveLoading, setSaveLoading] = useState(false);

  const loadGrados = () => {
    gradosApi
      .getAll()
      .then((r) => setGrados(r.data))
      .catch(() => {});
  };

  useEffect(() => {
    loadGrados();
    asignaturasApi.getAll().then((r) => setAsignaturas(r.data)).catch(() => {});
  }, []);

  const createGrado = async (data: any) => {
    try {
      await gradosApi.create(data);
      loadGrados();
      return true;
    } catch (err) {
      console.error('Error creando grado:', err);
      throw err;
    }
  };

  const openEdit = (g: Grado) => {
    setEditGrado(g);
    setSelected(new Set(g.asignaturaIds || []));
  };

  const toggleAsignatura = (id: number) => {
    setSelected((prev) => {
      const copy = new Set(prev);
      if (copy.has(id)) copy.delete(id);
      else copy.add(id);
      return copy;
    });
  };

  const saveEdit = async () => {
    if (!editGrado) return;
    const original = new Set(editGrado.asignaturaIds || []);
    const added = Array.from(selected).filter((x) => !original.has(x));
    const removed = Array.from(original).filter((x) => !selected.has(x));
    setSaveLoading(true);
    try {
      await Promise.all([
        ...added.map((aid) => gradosApi.addAsignatura(editGrado.id, aid)),
        ...removed.map((aid) => gradosApi.removeAsignatura(editGrado.id, aid)),
      ]);
      setEditGrado(null);
      loadGrados();
    } catch (err) {
      console.error('Error guardando edición de grado:', err);
      throw err;
    } finally {
      setSaveLoading(false);
    }
  };

  const deleteSelected = async (ids: number[]) => {
    setSaveLoading(true);
    try {
      const results = await Promise.allSettled(ids.map((id) => asignaturasApi.delete(id)));
      const succeeded = results.filter(r => r.status === 'fulfilled').length;
      const failed = results.length - succeeded;
      const succeededIds = ids.filter((_, i) => results[i].status === 'fulfilled');
      setAsignaturas(prev => prev.filter(a => !succeededIds.includes(a.id)));
      setSelected(prev => {
        const copy = new Set(prev);
        succeededIds.forEach(id => copy.delete(id));
        return copy;
      });
      loadGrados();
      return { succeeded, failed };
    } catch (err) {
      console.error('Error borrando asignaturas:', err);
      throw err;
    } finally {
      setSaveLoading(false);
    }
  };

  return { grados, asignaturas, editGrado, selected, saveLoading, createGrado,openEdit,
    toggleAsignatura,saveEdit,deleteSelected,setEditGrado,setAsignaturas,loadGrados };
}
