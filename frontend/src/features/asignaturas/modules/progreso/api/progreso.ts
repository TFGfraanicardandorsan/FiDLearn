export const progresoApi = {
  getByAsignatura: function (asignaturaId: number) { return api.get<Progreso>('/progreso/asignatura/' + asignaturaId); },
  getGlobal: function () { return api.get<Progreso[]>('/progreso/global'); },
};
