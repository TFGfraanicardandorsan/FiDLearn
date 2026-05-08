import { useEffect, useState, type FormEvent } from 'react';
import { asignaturasApi } from '../../../api/endpoints';
import { valoracionesApi } from '../api/valoraciones';
import type { Asignatura } from '../../../types';
import type { Valoracion } from '../types';
import type { AxiosResponse } from 'axios';

export type ValoracionFormState = {
  puntuacion: number;
  comentario: string;
  puntosMejora: string;
  profesorId: number;
  asignaturaId: number;
};

export default function useValoraciones() {
  const [items, setItems] = useState<Valoracion[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [asignaturas, setAsignaturas] = useState<Asignatura[]>([]);
  const [form, setForm] = useState<ValoracionFormState>({ puntuacion: 5, comentario: '', puntosMejora: '', profesorId: 0, asignaturaId: 0 });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [profesores, setProfesores] = useState<Array<{ id: number; nombre: string }>>([]);

  function loadValoraciones() {
    setLoading(true);
    valoracionesApi
      .getAll()
      .then((r) => setItems(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadValoraciones();
    asignaturasApi.getAll().then((r) => setAsignaturas(r.data));
  }, []);

  useEffect(() => {
    if (form.asignaturaId > 0) {
      const asig = asignaturas.find((a) => a.id === form.asignaturaId);
      if (asig && asig.profesorIds && asig.profesorIds.length > 0) {
        const profList: Array<{ id: number; nombre: string }> = [];
        asig.profesorIds.forEach((pid: number) => {
          profList.push({ id: pid, nombre: 'Profesor #' + pid });
        });
        setProfesores(profList);
      } else {
        setProfesores([]);
      }
    }
  }, [form.asignaturaId, asignaturas]);

  function handleCreate(e?: FormEvent) {
    if (e) e.preventDefault();
    setSaving(true);
    setFormError('');
    valoracionesApi
      .create({
        puntuacion: form.puntuacion,
        comentario: form.comentario,
        puntosMejora: form.puntosMejora,
        profesorId: form.profesorId,
        asignaturaId: form.asignaturaId,
      })
      .then(() => {
        setShowForm(false);
        setForm({ puntuacion: 5, comentario: '', puntosMejora: '', profesorId: 0, asignaturaId: 0 });
        setFormError('');
        loadValoraciones();
      })
      .catch((err: any) => {
        const msg = (err.response && err.response.data && err.response.data.message) || 'Error al enviar la valoracion';
        setFormError(msg);
      })
      .finally(() => setSaving(false));
  }

  function handleDelete(id: number) {
    if (!confirm('Eliminar esta valoracion?')) return;
    valoracionesApi
      .delete(id)
      .then(() => setItems((prev) => prev.filter((v) => v.id !== id)))
      .catch(() => alert('Error al eliminar'));
  }

  return {
    items,
    loading,
    showForm,
    setShowForm,
    asignaturas,
    form,
    setForm,
    saving,
    formError,
    profesores,
    loadValoraciones,
    handleCreate,
    handleDelete,
  } as const;
}
