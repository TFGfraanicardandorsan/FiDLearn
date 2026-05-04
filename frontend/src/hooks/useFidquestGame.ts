import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { fidquestApi } from '../api/fidquest';
import { asignaturasApi } from '../api/endpoints';
import useQuestionNarration from './useQuestionNarration';
import type { FeedbackState, QuizStage, DemoSession } from '../components/fidquest/types';
import type {
  Asignatura,
  ComodinPartidaFidquestView,
  CuestionarioFidquestView,
  FidquestDocumentoIngestaResponse,
  FidquestDocumentoStatusView,
  FidquestQuestionView,
  PartidaFidquestView,
  TipoComodinFidquest,
} from '../types';

const STORAGE_KEY = 'fidquest';
const DEFAULT_TOTAL_QUESTIONS = 12;
const QUESTION_TIME_LIMIT = 25;

function normalizeTitle(name: string) {
  return name.replace(/\.[^.]+$/, '').trim() || 'Documento FiDQuest';
}

function getStoredSession(): DemoSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DemoSession;
  } catch {
    return null;
  }
}

function saveSession(session: DemoSession | null) {
  if (!session) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

 

export type FidquestGameHook = {
  asignaturas: Asignatura[];
  loadingAsignaturas: boolean;
  uploading: boolean;
  starting: boolean;
  submitting: boolean;
  stage: QuizStage;
  error: string;
  narrationEnabled: boolean;
  documento: FidquestDocumentoIngestaResponse | null;
  documentStatus: FidquestDocumentoStatusView | null;
  questionnaire: CuestionarioFidquestView | null;
  partida: PartidaFidquestView | null;
  currentQuestion: FidquestQuestionView | null;
  file: File | null;
  titulo: string;
  asignaturaId: string;
  feedback: FeedbackState;
  comodinEffect: ComodinPartidaFidquestView | null;
  usingComodin: boolean;
  timeLeft: number;
  selectedOption: string | null;
  statusMessage: string;
  polling: boolean;
  finishReason: 'timeout' | 'wrong' | 'plantarse' | null;
  score: number;
  usedComodines: TipoComodinFidquest[];
  total: number;
  currentNumber: number;
  currentProgress: number;
  selectedAsignatura: Asignatura | null;
  isPreparing: boolean;
  isReady: boolean;
  isGame: boolean;
  isSetup: boolean;
  canStartGame: boolean;
  defaultTotalQuestions: number;
  setNarrationEnabled: (next: boolean | ((value: boolean) => boolean)) => void;
  voiceGender: 'male' | 'female';
  setVoiceGender: (next: 'male' | 'female') => void;
  setFile: (next: File | null) => void;
  setTitulo: (next: string) => void;
  setAsignaturaId: (next: string) => void;
  handleUpload: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  handleStartGame: () => Promise<void>;
  handleAnswer: (optionLabel: string) => Promise<void>;
  handleUseComodin: (tipo: TipoComodinFidquest) => Promise<void>;
  handlePlantarse: () => Promise<void>;
  handleTimeOut: () => Promise<void>;
  handleRepeatVoice: () => void;
  resetFlow: () => void;
};

export default function useFidquestGame(): FidquestGameHook {
  const [asignaturas, setAsignaturas] = useState<Asignatura[]>([]);
  const [loadingAsignaturas, setLoadingAsignaturas] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [stage, setStage] = useState<QuizStage>('setup');
  const [error, setError] = useState('');
  const [narrationEnabled, setNarrationEnabled] = useState(true);
  const [documento, setDocumento] = useState<FidquestDocumentoIngestaResponse | null>(null);
  const [documentStatus, setDocumentStatus] = useState<FidquestDocumentoStatusView | null>(null);
  const [questionnaire, setQuestionnaire] = useState<CuestionarioFidquestView | null>(null);
  const [session, setSession] = useState<DemoSession | null>(null);
  const [partida, setPartida] = useState<PartidaFidquestView | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<FidquestQuestionView | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [titulo, setTitulo] = useState('');
  const [asignaturaId, setAsignaturaId] = useState('');
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [comodinEffect, setComodinEffect] = useState<ComodinPartidaFidquestView | null>(null);
  const [usingComodin, setUsingComodin] = useState(false);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME_LIMIT);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('Sube un PDF para preparar una partida nueva.');
  const [polling, setPolling] = useState(false);
  const [finishReason, setFinishReason] = useState<'timeout' | 'wrong' | 'plantarse' | null>(null);
  const timerRef = useRef<number | null>(null);
  const pollRef = useRef<number | null>(null);
  const { narrateQuestion, voiceGender, setVoiceGender } = useQuestionNarration(narrationEnabled);

  useEffect(() => {
    asignaturasApi.getAll()
      .then((response) => {
        setAsignaturas(response.data);
        if (response.data.length > 0) {
          setAsignaturaId((current) => current || String(response.data[0].id));
        }
      })
      .catch(() => setError('No se pudieron cargar las asignaturas disponibles.'))
      .finally(() => setLoadingAsignaturas(false));
  }, []);

  useEffect(() => {
    const stored = getStoredSession();
    if (!stored) return;
    setSession(stored);
    setTitulo(stored.titulo);
    setAsignaturaId(String(stored.asignaturaId));
    setStage(stored.partidaId ? 'playing' : 'preparing');
    setStatusMessage('Sesión recuperada. Revalidando estado del documento...');
    fidquestApi.getDocumentStatus(stored.documentoId)
      .then((response) => {
        setDocumento(null);
        setDocumentStatus(response.data);
        setQuestionnaire({
          id: stored.cuestionarioId,
          documentoId: stored.documentoId,
          titulo: response.data.cuestionarioActivoTitulo || stored.titulo,
          totalPreguntasObjetivo: DEFAULT_TOTAL_QUESTIONS,
          totalPreguntasGeneradas: 0,
          activo: true,
          fechaGeneracion: response.data.fechaSubida,
        });
        if (stored.partidaId) {
          return fidquestApi.getPartida(stored.partidaId);
        }
        return null;
      })
      .then((response) => {
        if (!response) return;
        setPartida(response.data);
        setCurrentQuestion(response.data.preguntaActual);
        setStage(response.data.estado === 'JUGANDO' ? 'playing' : 'finished');
        setStatusMessage('Partida recuperada.');
      })
      .catch(() => {
        setError('Se recuperó una sesión, pero no se pudo validar contra el backend.');
      });
  }, []);

  useEffect(() => {
    if (!session?.documentoId || stage !== 'preparing') return;

    let cancelled = false;
    setPolling(true);

    const poll = async () => {
      try {
        const response = await fidquestApi.getDocumentStatus(session.documentoId);
        if (cancelled) return;
        setDocumentStatus(response.data);
        if (response.data.estadoIndexacion === 'INDEXADO' || response.data.estadoIndexacion === 'INDEXADO_CON_ERRORES') {
          setStage('ready');
          setStatusMessage(
            response.data.estadoIndexacion === 'INDEXADO_CON_ERRORES'
              ? 'Documento indexado con algunos errores. Ya puedes empezar la partida.'
              : 'Documento indexado. Ya puedes empezar la partida.',
          );
          setPolling(false);
          return;
        }
        if (response.data.estadoIndexacion === 'FALLIDO') {
          setStage('setup');
          setStatusMessage('El indexado falló. Puedes intentar subir el archivo otra vez.');
          setPolling(false);
          return;
        }
        pollRef.current = window.setTimeout(poll, 2000);
      } catch {
        if (!cancelled) {
          setError('No se pudo consultar el estado del documento.');
          setPolling(false);
        }
      }
    };

    poll();
    return () => {
      cancelled = true;
      if (pollRef.current) {
        window.clearTimeout(pollRef.current);
      }
    };
  }, [session?.documentoId, stage]);

  useEffect(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (stage !== 'playing' || !currentQuestion) return;

    setTimeLeft(QUESTION_TIME_LIMIT);
    let cancelled = false;
    narrateQuestion(currentQuestion).catch(() => undefined);

    timerRef.current = window.setInterval(() => {
      setTimeLeft((remaining) => {
        if (remaining <= 1) {
          window.clearInterval(timerRef.current as number);
          timerRef.current = null;
          if (!cancelled) {
            handleTimeOut();
          }
          return 0;
        }
        return remaining - 1;
      });
    }, 1000);

    return () => {
      cancelled = true;
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, currentQuestion?.pregunta, narrationEnabled]);

  const selectedAsignatura = useMemo(
    () => asignaturas.find((item) => item.id === Number(asignaturaId)) || null,
    [asignaturas, asignaturaId],
  );

  const resetFlow = () => {
    setError('');
    setFeedback(null);
    setComodinEffect(null);
    setUsingComodin(false);
    setDocumentStatus(null);
    setDocumento(null);
    setQuestionnaire(null);
    setPartida(null);
    setCurrentQuestion(null);
    setSelectedOption(null);
    setTimeLeft(QUESTION_TIME_LIMIT);
    setSession(null);
    setStage('setup');
    setStatusMessage('Sube un PDF para preparar una partida nueva.');
    setFinishReason(null);
    saveSession(null);
  };

  const persistSession = (nextSession: DemoSession | null) => {
    setSession(nextSession);
    saveSession(nextSession);
  };

  const handleUpload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (!file) {
      setError('Selecciona un PDF antes de continuar.');
      return;
    }
    if (!asignaturaId) {
      setError('Selecciona una asignatura.');
      return;
    }

    setUploading(true);
    setStage('preparing');
    setStatusMessage('Subiendo PDF y generando el cuestionario inicial...');

    try {
      const uploadResponse = await fidquestApi.uploadPdf({
        file,
        asignaturaId: Number(asignaturaId),
        titulo: titulo.trim() || normalizeTitle(file.name),
      });

      setDocumento(uploadResponse.data);
      setStatusMessage('PDF subido. Creando cuestionario y esperando indexado...');

      const questionnaireResponse = await fidquestApi.createQuestionnaire({
        documentoId: uploadResponse.data.documentoId,
        titulo: titulo.trim() || normalizeTitle(file.name),
        totalPreguntasObjetivo: DEFAULT_TOTAL_QUESTIONS,
      });

      setQuestionnaire(questionnaireResponse.data);
      persistSession({
        documentoId: uploadResponse.data.documentoId,
        cuestionarioId: questionnaireResponse.data.id,
        titulo: questionnaireResponse.data.titulo,
        asignaturaId: Number(asignaturaId),
        fileName: file.name,
      });

      const documentStatusResponse = await fidquestApi.getDocumentStatus(uploadResponse.data.documentoId);
      setDocumentStatus(documentStatusResponse.data);
      setStatusMessage('Documento registrado. El backend está indexando y prewameando la partida.');
      setStage(
        documentStatusResponse.data.estadoIndexacion === 'INDEXADO' ||
          documentStatusResponse.data.estadoIndexacion === 'INDEXADO_CON_ERRORES'
          ? 'ready'
          : 'preparing',
      );
    } catch (requestError: any) {
      setStage('setup');
      setError(requestError?.response?.data?.message || 'No se pudo preparar el juego.');
    } finally {
      setUploading(false);
    }
  };

  const handleStartGame = async () => {
    if (!session?.cuestionarioId) return;

    setStarting(true);
    setError('');
    setStatusMessage('Iniciando la partida...');
    setComodinEffect(null);
    setFinishReason(null);

    try {
      const response = await fidquestApi.startPartida(session.cuestionarioId);
      setPartida(response.data);
      setCurrentQuestion(response.data.preguntaActual);
      setSelectedOption(null);
      setFeedback(null);
      setStage(response.data.estado === 'JUGANDO' ? 'playing' : 'finished');
      setStatusMessage('Partida iniciada.');
      persistSession({
        ...session,
        partidaId: response.data.partidaId,
      });
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'No se pudo iniciar la partida.');
    } finally {
      setStarting(false);
    }
  };

  const finishGame = (nextPartida: PartidaFidquestView) => {
    setPartida(nextPartida);
    setCurrentQuestion(nextPartida.preguntaActual);
    setStage('finished');
    setStatusMessage('Partida terminada.');
    setSelectedOption(null);
    setComodinEffect(null);
    setUsingComodin(false);
    if (session) {
      persistSession({
        ...session,
        partidaId: nextPartida.partidaId,
      });
    }
  };

  const handleAnswer = async (optionLabel: string) => {
    if (!partida || !currentQuestion || !session?.partidaId || submitting) return;

    setSubmitting(true);
    setSelectedOption(optionLabel);
    setError('');

    try {
      const elapsed = QUESTION_TIME_LIMIT - timeLeft;
      const response = await fidquestApi.answerQuestion(partida.partidaId, optionLabel, elapsed * 1000);
      const result = response.data;
      setPartida(result.partida);
      setFeedback({
        correcta: result.correcta,
        puntos: result.puntosOtorgados || 0,
        explicacion: result.explicacion || currentQuestion.explicacion || '',
      });
      setStatusMessage(result.correcta ? 'Respuesta correcta.' : 'Respuesta incorrecta.');

      if (result.partida.estado === 'JUGANDO' && result.partida.preguntaActual) {
        window.setTimeout(() => {
          setFeedback(null);
          setSelectedOption(null);
          setComodinEffect(null);
          setFinishReason(null);
          setCurrentQuestion(result.partida.preguntaActual);
          setStage('playing');
          setTimeLeft(QUESTION_TIME_LIMIT);
        }, 1300);
      } else {
          if (!result.correcta && result.partida.estado === 'FALLADA') {
            setFinishReason('wrong');
          } else {
            setFinishReason(null);
          }
        window.setTimeout(() => finishGame(result.partida), 1100);
      }
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'No se pudo registrar la respuesta.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUseComodin = async (tipo: TipoComodinFidquest) => {
    if (!partida || !currentQuestion || usingComodin || submitting || feedback) return;

    setUsingComodin(true);
    setError('');
    setStatusMessage('Aplicando comodín...');

    try {
      const response = await fidquestApi.usarComodin(partida.partidaId, tipo);
      setPartida(response.data.partida);
      setComodinEffect(response.data);
      setStatusMessage('Comodín aplicado.');
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'No se pudo aplicar el comodin.');
    } finally {
      setUsingComodin(false);
    }
  };

  const handleTimeOut = async () => {
    if (!partida || stage !== 'playing') return;
    setStatusMessage('Tiempo agotado. La partida se marcará como fallada.');
    try {
      setFinishReason('timeout');
      const response = await fidquestApi.fallar(partida.partidaId);
      finishGame(response.data);
    } catch {
      setError('No se pudo cerrar la partida por tiempo agotado.');
    }
  };

  const handlePlantarse = async () => {
    if (!partida || stage !== 'playing') return;
    setStatusMessage('Te has plantado. Cerrando la partida.');
    try {
      setFinishReason('plantarse');
      const response = await fidquestApi.plantarse(partida.partidaId);
      finishGame(response.data);
    } catch {
      setError('No se pudo cerrar la partida al plantarse.');
    }
  };

  const handleRepeatVoice = () => {
    if (!currentQuestion) return;
    narrateQuestion(currentQuestion).catch(() => undefined);
  };

  const score = stage === 'finished'
    ? partida?.puntosFinales ?? 0
    : partida?.puntosAcumulados ?? 0;
  const usedComodines = partida?.comodinesUsadosTipos ?? [];
  const total = partida?.totalPreguntas ?? DEFAULT_TOTAL_QUESTIONS;
  const currentNumber = partida?.preguntaActualNumero ?? 0;
  const currentProgress = total > 0 ? Math.round((currentNumber / total) * 100) : 0;
  const isPreparing = stage === 'preparing';
  const isReady = stage === 'ready';
  const isGame = stage === 'playing' || stage === 'finished';
  const isSetup = stage === 'setup';
  const canStartGame = isReady && !!session?.cuestionarioId;

  return {
    asignaturas,
    loadingAsignaturas,
    uploading,
    starting,
    submitting,
    stage,
    error,
    narrationEnabled,
    documento,
    documentStatus,
    questionnaire,
    partida,
    currentQuestion,
    file,
    titulo,
    asignaturaId,
    feedback,
    comodinEffect,
    usingComodin,
    timeLeft,
    selectedOption,
    statusMessage,
    polling,
    finishReason,
    score,
    usedComodines,
    total,
    currentNumber,
    currentProgress,
    selectedAsignatura,
    isPreparing,
    isReady,
    isGame,
    isSetup,
    canStartGame,
    defaultTotalQuestions: DEFAULT_TOTAL_QUESTIONS,
    setNarrationEnabled,
    voiceGender,
    setVoiceGender,
    setFile,
    setTitulo,
    setAsignaturaId,
    handleUpload,
    handleStartGame,
    handleAnswer,
    handleUseComodin,
    handlePlantarse,
    handleTimeOut,
    handleRepeatVoice,
    resetFlow,
  };
}
