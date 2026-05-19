import api from '../../../api/client';
import type { Anuncio } from '../../anuncios/types';
import type { Asignatura } from '../../asignaturas/types';
import type { SolicitudTutoria } from '../../asignaturas/modules/tutorias/types';
import type { Tarea } from '../../asignaturas/modules/tareas/types';

export const calendarioApi = {
  getAsignaturas: () => api.get<Asignatura[]>('/asignaturas'),
  getTareasByAsignatura: (asignaturaId: number) => api.get<Tarea[]>(`/tareas/asignatura/${asignaturaId}`),
  getAnunciosByAsignatura: (asignaturaId: number) => api.get<Anuncio[]>(`/anuncios/asignatura/${asignaturaId}`),
  getMisSolicitudes: () => api.get<SolicitudTutoria[]>('/tutorias/solicitudes/mis-solicitudes'),
};
