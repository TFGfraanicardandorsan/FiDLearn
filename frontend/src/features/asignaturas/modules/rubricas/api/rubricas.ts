import api from '../../../../../api/client';
import type { Rubrica } from '../types';

export const rubricasApi = {
  getByTarea: function (tareaId: number) { return api.get<Rubrica>('/rubricas/tarea/' + tareaId); },
  getById: function (id: number) { return api.get<Rubrica>('/rubricas/' + id); },
  crear: function (data: Partial<Rubrica>) { return api.post<Rubrica>('/rubricas', data); },
  eliminar: function (id: number) { return api.delete('/rubricas/' + id); },
};
