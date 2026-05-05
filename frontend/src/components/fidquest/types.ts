export type QuizStage = 'setup' | 'preparing' | 'ready' | 'playing' | 'finished';


export type FeedbackState = {
  correcta: boolean;
  puntos: number;
  explicacion: string;
} | null;

export type DemoSession = {
  documentoId: number;
  cuestionarioId: number;
  partidaId?: number;
  titulo: string;
  asignaturaId: number;
  fileName: string;
};