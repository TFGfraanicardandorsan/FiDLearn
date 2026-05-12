import { useEffect, useState } from 'react';
import { gruposApi } from '../api/grupos';
import type { Grupo } from '../types';

export function useAsignaturaGrupos(id: number) {
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  const [showGrupoForm, setShowGrupoForm] = useState(false);
  const [grupoForm, setGrupoForm] = useState({ nombre: '', tipo: 'TEORIA', inscribible: true });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // ======================
  // LOAD GRUPOS
  // ======================
  function loadGrupos() {
    if (!id) return;

    setLoading(true);
    setError('');

    gruposApi
      .getByAsignatura(Number(id))
      .then((r) => setGrupos(r.data))
      .catch(() => setError('Error al cargar grupos'))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    if (id) loadGrupos();
  }, [id]);

  // ======================
  // CREATE GRUPO
  // ======================
  async function handleCreateGrupo(e?: any) {
    if (e?.preventDefault) e.preventDefault();
    if (!id) return;

    try {
      await gruposApi.create({
        ...grupoForm,
        asignaturaId: Number(id),
      });

      setGrupoForm({
        nombre: '',
        tipo: 'TEORIA',
        inscribible: true,
      });

      setShowGrupoForm(false);
      loadGrupos();
    } catch (err) {
      setError('Error al crear grupo');
    }
  }

  // ======================
  // SELF ENROL
  // ======================
  async function handleSelfEnrol(grupoId: number, onSuccess?: () => void) {
    try {
      await gruposApi.selfEnrol(grupoId);
      loadGrupos();
      onSuccess?.();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Error al inscribirse');
    }
  }

  // ======================
  // SELF UNENROL
  // ======================
  async function handleSelfUnenrol(grupoId: number, onSuccess?: () => void) {
    try {
      await gruposApi.selfUnenrol(grupoId);
      loadGrupos();
      onSuccess?.();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Error al abandonar');
    }
  }

  // ======================
  // TOGGLE INSCRIBIBLE
  // ======================
  async function handleToggleInscribible(grupoId: number, onSuccess?: () => void) {
    try {
      await gruposApi.toggleInscribible(grupoId);
      loadGrupos();
      onSuccess?.();
    } catch {
      alert('Error al actualizar grupo');
    }
  }

  // ======================
  // DELETE GRUPO
  // ======================
  async function handleDeleteGrupo(grupoId: number, onSuccess?: () => void) {
    if (!confirm('¿Eliminar este grupo?')) return;

    try {
      await gruposApi.delete(grupoId);
      loadGrupos();
      onSuccess?.();
    } catch {
      alert('Error al eliminar grupo');
    }
  }

  return {
    // state
    grupos,
    showGrupoForm,
    grupoForm,
    loading,
    error,

    // setters (UI controlada desde el panel)
    setShowGrupoForm,
    setGrupoForm,

    // actions
    loadGrupos,
    handleCreateGrupo,
    handleSelfEnrol,
    handleSelfUnenrol,
    handleToggleInscribible,
    handleDeleteGrupo,
  };
}