import api from '../../../../../api/client';
import type { HorarioTutoria, CreateHorarioTutoria, SolicitudTutoria, CreateSolicitudTutoria } from '../types';

export const tutoriasApi = {
  // Horarios (office-hours windows published by teachers)
  getHorariosByAsignatura: (asignaturaId: number) =>
    api.get<HorarioTutoria[]>(`/tutorias/horarios/asignatura/${asignaturaId}`),
  getMisHorarios: () =>
    api.get<HorarioTutoria[]>('/tutorias/horarios/mis-horarios'),
  crearHorario: (data: CreateHorarioTutoria) =>
    api.post<HorarioTutoria>('/tutorias/horarios', data),
  deleteHorario: (id: number) =>
    api.delete(`/tutorias/horarios/${id}`),

  // Solicitudes (bookings by students)
  getMisSolicitudes: () =>
    api.get<SolicitudTutoria[]>('/tutorias/solicitudes/mis-solicitudes'),
  getMisReuniones: () =>
    api.get<SolicitudTutoria[]>('/tutorias/solicitudes/mis-reuniones'),
  getSolicitudesByHorario: (horarioId: number) =>
    api.get<SolicitudTutoria[]>(`/tutorias/solicitudes/horario/${horarioId}`),
  getSolicitudesByAsignatura: (asignaturaId: number) =>
    api.get<SolicitudTutoria[]>(`/tutorias/solicitudes/asignatura/${asignaturaId}`),
  solicitarTutoria: (data: CreateSolicitudTutoria) =>
    api.post<SolicitudTutoria>('/tutorias/solicitudes', data),
  confirmarSolicitud: (id: number) =>
    api.patch<SolicitudTutoria>(`/tutorias/solicitudes/${id}/confirmar`),
  cancelarSolicitud: (id: number) =>
    api.patch<SolicitudTutoria>(`/tutorias/solicitudes/${id}/cancelar`),
};
