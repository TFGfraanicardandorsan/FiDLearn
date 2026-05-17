import { useEffect, useState } from 'react';
import { asignaturasApi } from '../../asignaturas/api/asignaturas';
import type { Asignatura} from '../../asignaturas/types';
import type { Clase } from '../types';
import type { Usuario } from '../../auth/types';
import { usuariosApi } from '../../auth/api/endpointsApi';
import { clasesApi } from '../api/clases';

export function useClases() {
  const [items, setItems] = useState<Clase[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [asignaturas, setAsignaturas] = useState<Asignatura[]>([]);

  const loadClases = () => {
    setLoading(true);
    clasesApi
      .getAll()
      .then((r) => setItems(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadClases();
    Promise.all([usuariosApi.getAll(), asignaturasApi.getAll()])
      .then(([u, a]) => {
        setUsuarios(u.data);
        setAsignaturas(a.data);
      })
      .catch(() => {});
  }, []);

  const createClass = async (data: any) => {
    setSaving(true);
    try {
      await clasesApi.create(data);
      loadClases();
    }
    catch (err) {
      console.error('Error creando clase:', err);
      throw err;
    } finally {
      setSaving(false);
    }
  };

  return { items, loading, usuarios, asignaturas, createClass, saving, loadClases };
}
