import api from './client';
import type {
  CrearCuestionarioFidquestRequest,
  CuestionarioFidquestView,
  DificultadFidquest,
  FidquestDocumentoIngestaResponse,
  FidquestDocumentoStatusView,
  PartidaFidquestView,
  RespuestaPartidaFidquestView,
  ComodinPartidaFidquestView,
  TipoComodinFidquest,
} from '../types';

export interface UploadFidquestPdfRequest {
  file: File;
  asignaturaId: number;
  dificultadEstimada: DificultadFidquest;
  titulo?: string;
}

export const fidquestApi = {
  uploadPdf: ({ file, asignaturaId, dificultadEstimada, titulo }: UploadFidquestPdfRequest) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('asignaturaId', String(asignaturaId));
    formData.append('dificultadEstimada', dificultadEstimada);
    if (titulo) {
      formData.append('titulo', titulo);
    }
    return api.post<FidquestDocumentoIngestaResponse>('/fidquest/documentos/pdf', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getDocumentStatus: (documentoId: number) =>
    api.get<FidquestDocumentoStatusView>(`/fidquest/documentos/${documentoId}`),
  createQuestionnaire: (data: CrearCuestionarioFidquestRequest) =>
    api.post<CuestionarioFidquestView>('/fidquest/cuestionarios', data),
  getQuestionnairesByDocument: (documentoId: number) =>
    api.get<CuestionarioFidquestView[]>(`/fidquest/cuestionarios/documento/${documentoId}`),
  startPartida: (cuestionarioId: number) =>
    api.post<PartidaFidquestView>(`/fidquest/partidas/iniciar?cuestionarioId=${cuestionarioId}`),
  getPartida: (partidaId: number) => api.get<PartidaFidquestView>(`/fidquest/partidas/${partidaId}`),
  answerQuestion: (partidaId: number, opcionEtiqueta: string, tiempoRespuestaMs?: number) => {
    const tiempoQuery = tiempoRespuestaMs != null ? `&tiempoRespuestaMs=${tiempoRespuestaMs}` : '';
    return api.post<RespuestaPartidaFidquestView>(
      `/fidquest/partidas/${partidaId}/responder?opcionEtiqueta=${encodeURIComponent(opcionEtiqueta)}${tiempoQuery}`,
    );
  },
  plantarse: (partidaId: number) => api.post<PartidaFidquestView>(`/fidquest/partidas/${partidaId}/plantarse`),
  cerrar: (partidaId: number) => api.post<PartidaFidquestView>(`/fidquest/partidas/${partidaId}/cerrar`),
  usarComodin: (partidaId: number, tipo: TipoComodinFidquest) =>
    api.post<ComodinPartidaFidquestView>(`/fidquest/partidas/${partidaId}/comodin?tipo=${encodeURIComponent(tipo)}`),
};