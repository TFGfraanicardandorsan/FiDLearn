import api from '../../../api/client';
import type { AlertaConfig, ResumenSeguimiento, RiesgoAlumno } from '../types';

export const seguimientoApi = {
  resumen: () => api.get<ResumenSeguimiento>('/seguimiento/resumen'),
  porAsignatura: (asignaturaId: number) => api.get<RiesgoAlumno[]>(`/seguimiento/asignaturas/${asignaturaId}`),
  config: () => api.get<AlertaConfig>('/seguimiento/config'),
  guardarConfig: (config: AlertaConfig) => api.put<AlertaConfig>('/seguimiento/config', config),
  avisoSemanal: () => api.post<{ notificaciones: number }>('/seguimiento/aviso-semanal'),
  /** Descarga el CSV con la sesión actual (el enlace directo no llevaría el token). */
  descargarIndicadores: async () => {
    const res = await api.get<Blob>('/seguimiento/indicadores.csv', { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = `indicadores-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  },
};
