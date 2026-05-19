export interface HorarioTutoria {
  id: number;
  titulo: string | null;
  diasSemana: string[]; // e.g. ["MONDAY", "WEDNESDAY"]
  horaInicio: string; // HH:mm:ss
  horaFin: string;
  fechaInicio: string; // yyyy-MM-dd
  fechaFin: string;
  duracionMaximaMinutos: number | null;
  asignaturaId: number;
  asignaturaNombre: string;
  profesorId: number;
  profesorNombre: string;
  solicitudes: SolicitudTutoria[];
}

export interface CreateHorarioTutoria {
  titulo?: string;
  diasSemana: string[];
  horaInicio: string;
  horaFin: string;
  fechaInicio: string;
  fechaFin: string;
  duracionMaximaMinutos?: number | null;
  asignaturaId: number;
}

export interface SolicitudTutoria {
  id: number;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  estado: 'PENDIENTE' | 'CONFIRMADA' | 'CANCELADA';
  horarioId: number;
  estudianteId: number;
  estudianteNombre: string;
  profesorId: number;
  profesorNombre: string;
  asignaturaId: number;
  asignaturaNombre: string;
  createdAt: string;
}

export interface CreateSolicitudTutoria {
  horarioId: number;
  fecha: string;
  horaInicio: string;
  horaFin: string;
}