export type NivelRiesgo = 'BAJO' | 'MEDIO' | 'ALTO';
export type Severidad = 'BAJA' | 'MEDIA' | 'ALTA';

export interface MotivoRiesgo {
  texto: string;
  severidad: Severidad;
}

export interface RiesgoAlumno {
  estudianteId: number;
  nombre: string;
  apellido: string;
  email: string;
  asignaturaId: number;
  asignaturaNombre: string;
  asignaturaSiglas: string;
  nivel: NivelRiesgo;
  puntuacion: number;
  motivos: MotivoRiesgo[];
  porcentajeAsistencia: number | null;
  tareasVencidas: number;
  vencidasSinEntregar: number;
  notaMedia: number | null;
  diasSinActividad: number | null;
}

export interface IndicadorAsignatura {
  asignaturaId: number;
  nombre: string;
  siglas: string;
  gradoNombre: string | null;
  estudiantes: number;
  asistenciaMedia: number | null;
  tasaEntrega: number | null;
  notaMedia: number | null;
  riesgoAlto: number;
  riesgoMedio: number;
}

export interface ResumenSeguimiento {
  indicadores: IndicadorAsignatura[];
  alumnosEnRiesgo: RiesgoAlumno[];
  totalEstudiantes: number;
  totalRiesgoAlto: number;
  totalRiesgoMedio: number;
}

export interface AlertaConfig {
  asistenciaAviso: number;
  asistenciaCritica: number;
  minClases: number;
  vencidasAviso: number;
  vencidasCritico: number;
  notaAprobado: number;
  caidaNota: number;
  diasInactividadAviso: number;
  diasInactividadCritico: number;
  avisoSemanal: boolean;
}
