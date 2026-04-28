import type { DificultadFidquest } from '../../types'
export type QuizStage = 'setup' | 'preparing' | 'ready' | 'playing' | 'finished';


export type FeedbackState = {
  correcta: boolean;
  puntos: number;
  explicacion: string;
} | null;

// Duda: Por qué carajos se esta poniendo la dificultad cuando el propio prompt de generación la va incrementando según avanza el juego? No debería ser el propio prompt el que controle la dificultad y no una variable externa?
export type DemoSession = {
  documentoId: number;
  cuestionarioId: number;
  partidaId?: number;
  titulo: string;
  asignaturaId: number;
  dificultad: DificultadFidquest;
  fileName: string;
};