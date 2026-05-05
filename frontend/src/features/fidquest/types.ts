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

export type EstadoProcesamientoDocumentoFidquest = 'SUBIDO' | 'PROCESANDO' | 'LISTO' | 'FALLIDO';
export type EstadoIndexacionFidquest = 'PENDIENTE' | 'INDEXANDO' | 'INDEXADO' | 'INDEXADO_CON_ERRORES' | 'FALLIDO';
export type EstadoPartidaFidquest = 'CREADA' | 'JUGANDO' | 'COMPLETADA' | 'FALLADA' | 'PLANTADA';
export type TipoComodinFidquest = 'CINCUENTA_POR_CIENTO' | 'REVELAR_CORRECTA' | 'PORCENTAJES';

export interface FidquestQuestionOptionView {
  etiqueta: string;
  texto: string;
}

export interface FidquestQuestionView {
  pregunta: string;
  opciones: FidquestQuestionOptionView[];
  explicacion?: string | null;
}

export interface FidquestDocumentoIngestaResponse {
  documentoId: number;
  nombreOriginal: string;
  numeroPaginas: number;
  chunksGenerados: number;
  estadoProcesamiento: EstadoProcesamientoDocumentoFidquest;
  estadoIndexacion: EstadoIndexacionFidquest;
  duplicado: boolean;
}

export interface CrearCuestionarioFidquestRequest {
  documentoId: number;
  titulo?: string;
  totalPreguntasObjetivo?: number;
}

export interface CuestionarioFidquestView {
  id: number;
  documentoId: number;
  titulo: string;
  totalPreguntasObjetivo: number;
  totalPreguntasGeneradas: number;
  activo: boolean;
  fechaGeneracion: string;
}

export interface FidquestDocumentoStatusView {
  documentoId: number;
  nombreOriginal: string;
  estadoProcesamiento: EstadoProcesamientoDocumentoFidquest;
  estadoIndexacion: EstadoIndexacionFidquest;
  chunksGenerados: number;
  cuestionariosActivos: number;
  cuestionarioActivoId: number | null;
  cuestionarioActivoTitulo: string | null;
  fechaSubida: string;
  fechaProcesado: string | null;
}

export interface PartidaFidquestView {
  partidaId: number;
  cuestionarioId: number;
  documentoId: number;
  asignaturaId: number | null;
  estado: EstadoPartidaFidquest;
  nivelActual: number;
  preguntaActualNumero: number;
  puntosAcumulados: number;
  puntosFinales: number;
  multiplicadorActual: number;
  totalPreguntas: number;
  preguntasRestantes: number;
  preguntaActual: FidquestQuestionView | null;
  fechaInicio: string;
  fechaFin: string | null;
  comodinesUsados: number;
  comodinesUsadosTipos: TipoComodinFidquest[];
}

export interface RespuestaPartidaFidquestView {
  partida: PartidaFidquestView;
  correcta: boolean;
  puntosOtorgados: number | null;
  tiempoRespuestaMs: number | null;
  explicacion: string | null;
  siguientePregunta: FidquestQuestionView | null;
}

export interface ComodinPartidaFidquestView {
  partida: PartidaFidquestView;
  tipo: TipoComodinFidquest;
  efecto: Record<string, unknown>;
}