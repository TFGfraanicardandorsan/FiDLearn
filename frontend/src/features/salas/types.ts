import { Usuario } from '../auth/types';

export interface SalaAsignacion {
  personaId: number;
  personaNombre: string;
  rol: Usuario['role'];
  estado: EstadoAsignacion;
  moderador: boolean;
  asignadoEn: string;
}

export interface Sala {
  id: number;
  salaId: string;
  titulo: string;
  estado: EstadoSala;
  capacidad: number;
  porcentajeActivo: number;
  esSalaProfesor: boolean;
  jitsiRoom: string;
  horaInicio: string;
  horaFin: string;
  profesor?: Usuario;
  moderador?: Usuario;
  asignaciones: SalaAsignacion[];
}

export interface SalaCreateRequest {
  asignaturaId: number;
  profesorId: number;
  porcentajeSalas: number;
  alumnosEstimados?: number;
  horaInicio: string;
  horaFin: string;
  tituloBase?: string;
  capacidadPorSala?: number;
  crearSalaProfesor?: boolean;
  crearSalasEstudio?: boolean;
}

export interface SalaTokenRequest {
  salaId: number;
  personaId: number;
  ipSolicitada?: string;
}

export interface SalaSesionRequest {
  salaId: number;
  personaId: number;
}

export interface SalaTokenResponse {
  token: string;
  expiraEn: string;
  roomId: string;
  jitsiRoom: string;
  salaId: number;
  moderador: boolean;
}

export type EstadoSala = 'CREADA' | 'ABIERTA' | 'CERRADA';
export type EstadoAsignacion = 'PENDIENTE' | 'UNIDO' | 'ABANDONADO';
