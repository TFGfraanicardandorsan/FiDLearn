import api from '../../../../../api/client';
import type { Progreso } from '../types';

export const progresoApi = {
  getByAsignatura: function (asignaturaId: number) { return api.get<Progreso>('/progreso/asignatura/' + asignaturaId); },
  getGlobal: function () { return api.get<Progreso[]>('/progreso/global'); },
};
