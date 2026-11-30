import { useEffect, useMemo, useState } from 'react';
import { asignaturasApi } from '../../asignaturas/api/asignaturas';
import type { Asignatura } from '../../asignaturas/types';
import { tareasApi } from '../../asignaturas/modules/tareas/api/tareas';
import type { Tarea } from '../../asignaturas/modules/tareas/types';
import { progresoApi } from '../../asignaturas/modules/progreso/api/progreso';
import type { Progreso } from '../../asignaturas/modules/progreso/types';
import type { Anuncio } from '../../anuncios/types';
import { anunciosApi } from '../../anuncios/api/anuncios';
import { materialesApi } from '../../materiales/api/materiales';
import { usuariosApi } from '../../auth/api/endpointsApi';
import { clasesApi } from '../../clases/api/clases';
import { DASHBOARD_CARDS } from '../constants/constants';
import { getCardValue } from '../utils/getCardValue';
import type { Stats, UpcomingItem } from '../types';

export function useDashboard(role?: string) {
  const [stats, setStats] = useState<Stats>({ asignaturas: 0, usuarios: 0, clases: 0, materiales: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cursos, setCursos] = useState<Asignatura[]>([]);
  const [upcoming, setUpcoming] = useState<UpcomingItem[]>([]);
  const [recentAnuncios, setRecentAnuncios] = useState<Anuncio[]>([]);
  const [progresoList, setProgresoList] = useState<Progreso[]>([]);

  const cards = useMemo(() => DASHBOARD_CARDS.map((card) => ({ ...card, value: getCardValue(card.label, stats as unknown as Stats) })), [stats]);

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      setLoading(true); setError('');
      try {
        const coursesResponse = await asignaturasApi.getMine();
        if (!active) return;
        const allCursos = coursesResponse.data;
        setCursos(allCursos);
        setStats((current) => ({ ...current, asignaturas: allCursos.length }));

        const activity = await Promise.all(allCursos.map(async (asignatura: Asignatura) => {
          const [tareasResult, anunciosResult] = await Promise.allSettled([tareasApi.getByAsignatura(asignatura.id), anunciosApi.getByAsignatura(asignatura.id)]);
          return { asignatura, tareasResult, anunciosResult };
        }));
        if (!active) return;
        const deadlines: UpcomingItem[] = [];
        let anuncios: Anuncio[] = [];
        const now = Date.now();
        activity.forEach(({ asignatura, tareasResult, anunciosResult }) => {
          if (tareasResult.status === 'fulfilled') tareasResult.value.data.forEach((tarea: Tarea) => {
            if (tarea.fechaEntrega && new Date(tarea.fechaEntrega).getTime() >= now) deadlines.push({ id: tarea.id, titulo: tarea.titulo, fecha: tarea.fechaEntrega, tipo: tarea.tipoTarea, asignatura: asignatura.nombre, asignaturaId: asignatura.id });
          });
          if (anunciosResult.status === 'fulfilled') anuncios = anuncios.concat(anunciosResult.value.data);
        });
        deadlines.sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime());
        anuncios.sort((a, b) => a.fechaCreacion > b.fechaCreacion ? -1 : 1);
        setUpcoming(deadlines.slice(0, 5)); setRecentAnuncios(anuncios.slice(0, 5));

        const [progressResult] = await Promise.allSettled([progresoApi.getGlobal()]);
        if (active && progressResult.status === 'fulfilled') setProgresoList(progressResult.value.data);

        if (role === 'ROLE_ADMIN' || role === 'ROLE_PROFESOR') {
          const management = await Promise.allSettled([usuariosApi.getAll(), clasesApi.getAll(), materialesApi.getAll()]);
          if (!active) return;
          setStats((current) => ({ ...current, usuarios: management[0].status === 'fulfilled' ? management[0].value.data.length : 0, clases: management[1].status === 'fulfilled' ? management[1].value.data.length : 0, materiales: management[2].status === 'fulfilled' ? management[2].value.data.length : 0 }));
        }
      } catch {
        if (active) setError('No hemos podido cargar tu resumen. Puedes seguir entrando directamente en tus asignaturas.');
      } finally { if (active) setLoading(false); }
    };
    void loadDashboard();
    return () => { active = false; };
  }, [role]);

  return { loading, error, cursos, upcoming, recentAnuncios, progresoList, cards };
}
