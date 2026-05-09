import api from '../../../api/client';
import type { Asignatura, SolicitudTutoria, Tarea } from '../../../types';
import type { Anuncio } from '../../anuncios/types';

export const calendarioApi = {
  getAsignaturas: () => api.get<Asignatura[]>('/asignaturas'),
  getTareasByAsignatura: (asignaturaId: number) => api.get<Tarea[]>(`/tareas/asignatura/${asignaturaId}`),
  getAnunciosByAsignatura: (asignaturaId: number) => api.get<Anuncio[]>(`/anuncios/asignatura/${asignaturaId}`),
  getMisSolicitudes: () => api.get<SolicitudTutoria[]>('/tutorias/solicitudes/mis-solicitudes'),
};
