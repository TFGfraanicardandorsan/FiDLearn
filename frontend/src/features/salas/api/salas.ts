import api from '../../../api/client';
import type { Sala, SalaCreateRequest, SalaTokenRequest, SalaSesionRequest, SalaTokenResponse } from '../types';

export const salasApi = {
  listarPorAsignatura: (asignaturaId: number) =>
    api.get<Sala[]>(`/salas/asignaturas/${asignaturaId}`),
  crear: (data: SalaCreateRequest) => api.post<Sala[]>('/salas', data),
  generarToken: (data: SalaTokenRequest) => api.post<SalaTokenResponse>('/salas/token', data),
  marcarIngreso: (data: SalaSesionRequest) =>
    api.post<void>('/salas/token/join', null, { params: data }),
  marcarSalida: (data: SalaSesionRequest) =>
    api.post<void>('/salas/token/leave', null, { params: data }),
};