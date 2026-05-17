import { useEffect, useState, useMemo } from 'react';
import { asignaturasApi } from '../../asignaturas/api/asignaturas';
import type { Asignatura} from '../../asignaturas/types';
import {tareasApi} from '../../asignaturas/modules/tareas/api/tareas';
import type { Tarea} from '../../asignaturas/modules/tareas/types';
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


export function useDashboard() {
  const [stats, setStats] = useState<Stats>({ asignaturas: 0, usuarios: 0, clases: 0, materiales: 0 });
  const [loading, setLoading] = useState(true);
  const [cursos, setCursos] = useState<Asignatura[]>([]);
  const [upcoming, setUpcoming] = useState<UpcomingItem[]>([]);
  const [recentAnuncios, setRecentAnuncios] = useState<Anuncio[]>([]);
  const [progresoList, setProgresoList] = useState<Progreso[]>([]);

  const cards = useMemo(() => {
    return DASHBOARD_CARDS.map((card) => ({
      ...card,
      value: getCardValue(card.label, stats as unknown as Stats),
    }));
  }, [stats]);

  useEffect(() => {
    Promise.all([
      asignaturasApi.getAll(),
      usuariosApi.getAll(),
      clasesApi.getAll(),
      materialesApi.getAll(),
    ]).then((results) => {
      const allCursos = results[0].data;
      setStats({
        asignaturas: allCursos.length,
        usuarios: results[1].data.length,
        clases: results[2].data.length,
        materiales: results[3].data.length,
      });
      setCursos(allCursos);

      // Load upcoming deadlines & announcements per course
      const deadlines: UpcomingItem[] = [];
      let anuncios: Anuncio[] = [];
      const tareaPromises: Promise<void>[] = [];

      allCursos.forEach((asig: Asignatura) => {
        tareaPromises.push(
          tareasApi
            .getByAsignatura(asig.id)
            .then((r) => {
              const now = new Date().toISOString();
              r.data.forEach((t: Tarea) => {
                if (t.fechaEntrega && t.fechaEntrega >= now.substring(0, 10)) {
                  deadlines.push({
                    titulo: t.titulo,
                    fecha: t.fechaEntrega.substring(0, 10),
                    tipo: t.tipoTarea,
                    asignatura: asig.nombre,
                  });
                }
              });
            })
            .catch(() => {
              // Continue on error
            })
        );

        tareaPromises.push(
          anunciosApi
            .getByAsignatura(asig.id)
            .then((r) => {
              anuncios = anuncios.concat(r.data);
            })
            .catch(() => {
              // Continue on error
            })
        );
      });

      Promise.all(tareaPromises).then(() => {
        deadlines.sort((a, b) => (a.fecha < b.fecha ? -1 : 1));
        setUpcoming(deadlines.slice(0, 5));
        anuncios.sort((a, b) => (a.fechaCreacion > b.fechaCreacion ? -1 : 1));
        setRecentAnuncios(anuncios.slice(0, 5));
      });

      // Load progress
      progresoApi
        .getGlobal()
        .then((r) => {
          setProgresoList(r.data);
        })
        .catch(() => {
          // Continue on error
        });
    })
      .catch(() => {
        // Continue on error
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return { loading, cursos, upcoming, recentAnuncios, progresoList, cards,
  };
}
