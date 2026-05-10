import api from '../../../api/client';
import type { Logro } from '../types';

export const logrosApi = {
  getAll: function () { return api.get<Logro[]>('/logros'); },
  getMisLogros: function () { return api.get<Logro[]>('/logros/mis-logros'); },
  getByAsignatura: function (asignaturaId: number) { return api.get<Logro[]>('/logros/asignatura/' + asignaturaId); },
  getGenerales: function () { return api.get<Logro[]>('/logros/generales'); },
  crear: function (data: Partial<Logro>) { return api.post<Logro>('/logros', data); },
};