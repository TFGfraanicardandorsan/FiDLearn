import api from '../../../../../api/client';
import type { AsistenciaRecord } from '../types';

export const asistenciaApi = {
  getByAsignatura: function (asignaturaId: number) { return api.get<AsistenciaRecord[]>('/asistencia/asignatura/' + asignaturaId); },
  getByFecha: function (asignaturaId: number, fecha: string) { return api.get<AsistenciaRecord[]>('/asistencia/asignatura/' + asignaturaId + '/fecha/' + fecha); },
  getByEstudiante: function (estudianteId: number, asignaturaId: number) { return api.get<AsistenciaRecord[]>('/asistencia/estudiante/' + estudianteId + '/asignatura/' + asignaturaId); },
  registrar: function (data: Partial<AsistenciaRecord>) { return api.post<AsistenciaRecord>('/asistencia', data); },
  registrarLote: function (data: Partial<AsistenciaRecord>[]) { return api.post('/asistencia/lote', data); },
};
