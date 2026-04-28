import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { fidquestApi } from '../api/fidquest';
import { asignaturasApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import FidquestHeader from '../components/fidquest/FidquestHeader';
import FidquestSetupScreen from '../components/fidquest/FidquestSetupScreen';
import FidquestPreparingScreen from '../components/fidquest/FidquestPreparingScreen';
import FidquestReadyScreen from '../components/fidquest/FidquestReadyScreen';
import FidquestGameScreen from '../components/fidquest/FidquestGameScreen';
import type { FeedbackState, QuizStage, DemoSession } from '../components/fidquest/types';
import type { Asignatura, CuestionarioFidquestView, FidquestDocumentoIngestaResponse, DificultadFidquest, FidquestDocumentoStatusView, 
  FidquestQuestionView, PartidaFidquestView } from '../types';


const STORAGE_KEY = 'fidquest-demo-session';
const DEFAULT_TOTAL_QUESTIONS = 12;
const QUESTION_TIME_LIMIT = 25;

const narrationPitch = 0.95;
const narrationRate = 0.9;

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

function speakAsync(text: string, enabled: boolean) {
  return new Promise<void>((resolve) => {
    if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve();
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-ES';
    utterance.pitch = narrationPitch;
    utterance.rate = narrationRate;
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find((voice) => /spanish|es/i.test(voice.lang) || /spanish|es/i.test(voice.name));
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }
    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();
    window.speechSynthesis.speak(utterance);
  });
}

async function narrateQuestion(question: FidquestQuestionView, enabled: boolean) {
  if (!question) return;
  await speakAsync(question.pregunta, enabled);
  await speakAsync('Opciones disponibles', enabled);
  for (const option of question.opciones) {
    await speakAsync(`${option.etiqueta}. ${option.texto}`, enabled);
  }
}

export default function FidquestPage() {
  const { user } = useAuth();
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
  const [dificultad, setDificultad] = useState<DificultadFidquest>('MEDIA');
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME_LIMIT);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('Sube un PDF para preparar una partida nueva.');
  const [polling, setPolling] = useState(false);
  const timerRef = useRef<number | null>(null);
  const pollRef = useRef<number | null>(null);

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
    setDificultad(stored.dificultad);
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
          dificultadObjetivo: stored.dificultad,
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
    narrateQuestion(currentQuestion, narrationEnabled).catch(() => undefined);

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
        dificultadEstimada: dificultad,
        titulo: titulo.trim() || normalizeTitle(file.name),
      });

      setDocumento(uploadResponse.data);
      setStatusMessage('PDF subido. Creando cuestionario y esperando indexado...');

      const questionnaireResponse = await fidquestApi.createQuestionnaire({
        documentoId: uploadResponse.data.documentoId,
        titulo: titulo.trim() || normalizeTitle(file.name),
        dificultadObjetivo: dificultad,
        totalPreguntasObjetivo: DEFAULT_TOTAL_QUESTIONS,
      });

      setQuestionnaire(questionnaireResponse.data);
      persistSession({
        documentoId: uploadResponse.data.documentoId,
        cuestionarioId: questionnaireResponse.data.id,
        titulo: questionnaireResponse.data.titulo,
        asignaturaId: Number(asignaturaId),
        dificultad,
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
          setCurrentQuestion(result.partida.preguntaActual);
          setStage('playing');
          setTimeLeft(QUESTION_TIME_LIMIT);
        }, 1300);
      } else {
        window.setTimeout(() => finishGame(result.partida), 1100);
      }
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'No se pudo registrar la respuesta.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTimeOut = async () => {
    if (!partida || stage !== 'playing') return;
    setStatusMessage('Tiempo agotado. Cerrando la partida.');
    try {
      const response = await fidquestApi.plantarse(partida.partidaId);
      finishGame(response.data);
    } catch {
      setError('No se pudo cerrar la partida por tiempo agotado.');
    }
  };

  const score = partida?.puntosAcumulados ?? 0;
  const total = partida?.totalPreguntas ?? DEFAULT_TOTAL_QUESTIONS;
  const currentNumber = partida?.preguntaActualNumero ?? 0;
  const currentProgress = total > 0 ? Math.round((currentNumber / total) * 100) : 0;
  const isPreparing = stage === 'preparing';
  const isReady = stage === 'ready';
  const isGame = stage === 'playing' || stage === 'finished';
  const isSetup = stage === 'setup';
  const canStartGame = isReady && !!session?.cuestionarioId;

  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-slate-950 text-white shadow-2xl shadow-slate-900/40">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.2),_transparent_32%),radial-gradient(circle_at_top_right,_rgba(16,185,129,0.18),_transparent_28%),linear-gradient(180deg,_rgba(15,23,42,1)_0%,_rgba(2,6,23,1)_100%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:72px_72px] opacity-25" />

      <div className="relative px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
        <FidquestHeader
          userName={user?.username}
          title="Sube un PDF, prepara el cuestionario y juega en la misma pantalla."
          description="Esta vista conecta la subida de documentos, el indexado asíncrono, la creación del cuestionario y el arranque de la partida sobre el backend real."
          narrationEnabled={narrationEnabled}
          onToggleNarration={() => setNarrationEnabled((current) => !current)}
        />

        {error && (
          <div className="mb-5 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
            {error}
          </div>
        )}

        {isSetup && (
          <FidquestSetupScreen
            loadingAsignaturas={loadingAsignaturas}
            asignaturas={asignaturas}
            selectedAsignatura={selectedAsignatura}
            asignaturaId={asignaturaId}
            onAsignaturaChange={setAsignaturaId}
            file={file}
            onFileChange={setFile}
            titulo={titulo}
            onTituloChange={setTitulo}
            dificultad={dificultad}
            onDificultadChange={setDificultad}
            onSubmit={handleUpload}
            uploading={uploading}
            onReset={resetFlow}
          />
        )}

        {isPreparing && (
          <FidquestPreparingScreen
            statusMessage={statusMessage}
            documento={documento}
            documentStatus={documentStatus}
            questionnaire={questionnaire}
            polling={polling}
            onReset={resetFlow}
          />
        )}

        {isReady && (
          <FidquestReadyScreen
            statusMessage={statusMessage}
            documento={documento}
            documentStatus={documentStatus}
            questionnaire={questionnaire}
            onStartGame={handleStartGame}
            starting={starting}
            canStart={canStartGame}
          />
        )}

        {isGame && (
          <FidquestGameScreen
            stage={stage}
            partida={partida}
            currentQuestion={currentQuestion}
            documentStatus={documentStatus}
            documento={documento}
            questionnaire={questionnaire}
            score={score}
            total={total}
            currentNumber={currentNumber}
            currentProgress={currentProgress}
            timeLeft={timeLeft}
            feedback={feedback}
            selectedOption={selectedOption}
            submitting={submitting}
            onAnswer={handleAnswer}
            onTimeOut={handleTimeOut}
            onRepeatVoice={() => currentQuestion && narrateQuestion(currentQuestion, narrationEnabled).catch(() => undefined)}
            onStartGame={handleStartGame}
            onReset={resetFlow}
            defaultTotalQuestions={DEFAULT_TOTAL_QUESTIONS}
          />
        )}
      </div>
    </div>
  );
}