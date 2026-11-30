import { useState } from 'react';
import { usuariosApi } from '../../../../auth/api/endpointsApi';
import type { Usuario } from '../../../../auth/types';
import { asignaturasApi } from '../../../api/asignaturas';
import type { Asignatura } from '../../../types';

export function useAsignaturaProfesores(asignatura: Asignatura | null, setAsignatura: (a: Asignatura) => void) {
  const [profesorSearch, setProfesorSearch] = useState('');
  const [profesorResults, setProfesorResults] = useState<Usuario[]>([]);
  const [asignandoProfesor, setAsignandoProfesor] = useState(false);

  function searchProfesores(value: string) {
    setProfesorSearch(value);

    if (value.length <= 2) {
      setProfesorResults([]);
      return;
    }

    usuariosApi.search(value).then((r) => {
      setProfesorResults(
        r.data.filter((u: Usuario) => u.role === 'ROLE_PROFESOR')
      );
    });
  }

   async function refreshAsignatura() {
    if (!asignatura) return;
    const res = await asignaturasApi.getById(asignatura.id);
    setAsignatura(res.data); // 👈 clave
  }


  async function asignarProfesor(p: Usuario) {
    if (!asignatura) return null;

    setAsignandoProfesor(true);
    try {
      await asignaturasApi.addProfesor(asignatura.id, p.id);

      setProfesorSearch('');
      setProfesorResults([]);

      await refreshAsignatura();
    } finally {
      setAsignandoProfesor(false);
    }
  }

  async function quitarProfesor(p: { id: number }) {
    if (!asignatura) return null;

    setAsignandoProfesor(true);
    try {
      await asignaturasApi.removeProfesor(asignatura.id, p.id);

      setProfesorSearch('');
      setProfesorResults([]);

      await refreshAsignatura();
    } finally {
      setAsignandoProfesor(false);
    }
  }

  return {
    profesorSearch,
    profesorResults,
    asignandoProfesor,
    setProfesorSearch,
    searchProfesores,
    asignarProfesor,
    quitarProfesor,
  };
}