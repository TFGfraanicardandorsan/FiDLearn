import { useEffect, useState } from 'react';
import { usuariosApi } from '../../../../auth/api/endpointsApi';
import type { Usuario } from '../../../../auth/types';
import { asignaturasApi } from '../../../api/asignaturas';

export function useAsignaturaEstudiantes(id: number) {
  const [estudiantesList, setEstudiantesList] = useState<Usuario[]>([]);
  const [selectedEstudianteId, setSelectedEstudianteId] = useState<number | ''>('');
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [savingCsv, setSavingCsv] = useState(false);

  // ======================
  // LOAD USERS
  // ======================
  useEffect(() => {
    if (!id) return;

    usuariosApi.getAll().then((r) => {
      setEstudiantesList(
        r.data.filter((u: Usuario) => u.role === 'ROLE_ESTUDIANTE')
      );
    });
  }, [id]);

  // ======================
  // ADD ESTUDIANTE
  // ======================
  async function addEstudiante(estudianteId?: number) {
    const targetId = estudianteId ?? Number(selectedEstudianteId);
    if (!id || !targetId) return;

    const res = await asignaturasApi.addEstudiante(id, targetId);

    setSelectedEstudianteId('');
    return res.data;
  }

  // ======================
  // REMOVE ESTUDIANTE
  // ======================
  async function removeEstudiante(estudianteId: number) {
    if (!id) return;

    const res = await asignaturasApi.removeEstudiante(id, estudianteId);

    return res.data;
  }

  // ======================
  // IMPORT CSV
  // ======================
  async function importCsv() {
    if (!id || !csvFile) return;

    setSavingCsv(true);

    try {
      const res = await asignaturasApi.importEstudiantesCsv(id, csvFile);
      setCsvFile(null);
      return res.data;
    } finally {
      setSavingCsv(false);
    }
  }

  // ======================
  // DERIVED STATE (IMPORTANTE)
  // ======================
  const canImportCsv = !!csvFile && !savingCsv;

  return { estudiantesList, selectedEstudianteId, setSelectedEstudianteId,csvFile,
    setCsvFile, savingCsv, addEstudiante, removeEstudiante,importCsv,canImportCsv };
}