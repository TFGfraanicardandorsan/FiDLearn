import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { fidquestApi } from '../api/fidquest';
import { asignaturasApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import type {
  Asignatura,
  CuestionarioFidquestView,
  DificultadFidquest,
  FidquestDocumentoIngestaResponse,
  FidquestDocumentoStatusView,
  FidquestQuestionView,
  PartidaFidquestView,
} from '../types';

type DemoSession = {
  documentoId: number;
  cuestionarioId: number;
  partidaId?: number;
  titulo: string;
  asignaturaId: number;
  dificultad: DificultadFidquest;
  fileName: string;
};

type QuizStage = 'setup' | 'preparing' | 'ready' | 'playing' | 'finished';

type FeedbackState = {
  correcta: boolean;
  puntos: number;
  explicacion: string;
} | null;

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

  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-slate-950 text-white shadow-2xl shadow-slate-900/40">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.2),_transparent_32%),radial-gradient(circle_at_top_right,_rgba(16,185,129,0.18),_transparent_28%),linear-gradient(180deg,_rgba(15,23,42,1)_0%,_rgba(2,6,23,1)_100%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:72px_72px] opacity-25" />

      <div className="relative px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-cyan-200">
              <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_20px_rgba(103,232,249,0.8)]" />
              FiDQuest demo
            </div>
            <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
              Sube un PDF, prepara el cuestionario y juega en la misma pantalla.
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
              Esta vista conecta la subida de documentos, el indexado asíncrono, la creación del cuestionario y el arranque de la partida sobre el backend real.
            </p>
          </div>

          <div className="grid min-w-[240px] grid-cols-2 gap-3 text-sm">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Jugador</p>
              <p className="mt-1 font-semibold text-white">{user?.username || 'Invitado'}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Narración</p>
              <button
                type="button"
                onClick={() => setNarrationEnabled((current) => !current)}
                className="mt-1 font-semibold text-cyan-300 transition hover:text-cyan-200"
              >
                {narrationEnabled ? 'Activada' : 'Desactivada'}
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
            {error}
          </div>
        )}

        <div className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
          <section className="space-y-6">
            <div className="rounded-[28px] border border-white/10 bg-white/6 p-5 shadow-[0_24px_80px_rgba(2,6,23,0.35)] backdrop-blur-xl sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-white">Preparar partida</h2>
                  <p className="text-sm text-slate-400">Elige el documento y deja que el backend haga el resto.</p>
                </div>
                <button
                  type="button"
                  onClick={resetFlow}
                  className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-200 transition hover:bg-white/10"
                >
                  Reiniciar
                </button>
              </div>

              {loadingAsignaturas ? (
                <div className="rounded-2xl border border-white/10 bg-slate-900/60 px-4 py-8 text-center text-sm text-slate-300">
                  Cargando asignaturas...
                </div>
              ) : (
                <form onSubmit={handleUpload} className="grid gap-4 md:grid-cols-2">
                  <div className="md:col-span-2 rounded-3xl border border-dashed border-cyan-400/30 bg-slate-900/70 p-5 transition hover:border-cyan-300/60 hover:bg-slate-900">
                    <label className="block cursor-pointer">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-sm font-semibold text-white">Archivo PDF</p>
                          <p className="text-xs text-slate-400">Elige un archivo para extraer texto, indexarlo y generar el cuestionario.</p>
                        </div>
                        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                          {file ? file.name : 'Seleccionar archivo'}
                        </span>
                      </div>
                      <input
                        type="file"
                        accept="application/pdf"
                        className="mt-4 block w-full text-sm text-slate-300 file:mr-4 file:rounded-full file:border-0 file:bg-cyan-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-cyan-400"
                        onChange={(event) => setFile(event.target.files?.[0] || null)}
                      />
                    </label>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-200">Título del cuestionario</label>
                    <input
                      type="text"
                      value={titulo}
                      onChange={(event) => setTitulo(event.target.value)}
                      placeholder="Tema de examen, resumen o bloque"
                      className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/60"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-200">Asignatura</label>
                    <select
                      value={asignaturaId}
                      onChange={(event) => setAsignaturaId(event.target.value)}
                      className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400/60"
                    >
                      <option value="">Selecciona una asignatura</option>
                      {asignaturas.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.nombre}
                        </option>
                      ))}
                    </select>
                    {selectedAsignatura && (
                      <p className="mt-2 text-xs text-slate-500">{selectedAsignatura.descripcion || 'Sin descripción'}</p>
                    )}
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-200">Dificultad estimada</label>
                    <select
                      value={dificultad}
                      onChange={(event) => setDificultad(event.target.value as DificultadFidquest)}
                      className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400/60"
                    >
                      <option value="FACIL">Fácil</option>
                      <option value="MEDIA">Media</option>
                      <option value="DIFICIL">Difícil</option>
                    </select>
                  </div>

                  <div className="md:col-span-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="text-xs text-slate-400">
                      El backend generará 12 preguntas y guardará la partida con preguntas persistidas.
                    </div>
                    <button
                      type="submit"
                      disabled={uploading}
                      className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {uploading ? 'Preparando...' : 'Subir y preparar'}
                    </button>
                  </div>
                </form>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-[24px] border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
                <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Documento</p>
                <p className="mt-2 text-lg font-bold text-white">
                  {documento?.nombreOriginal || documentStatus?.nombreOriginal || titulo || 'Sin documento todavía'}
                </p>
                <p className="mt-2 text-sm text-slate-300">
                  Estado: <span className="font-semibold text-cyan-300">{documentStatus?.estadoIndexacion || documento?.estadoIndexacion || 'pendiente'}</span>
                </p>
                <p className="mt-1 text-sm text-slate-400">
                  {documentStatus?.chunksGenerados ?? documento?.chunksGenerados ?? 0} chunks · {documentStatus?.cuestionariosActivos ?? 0} cuestionarios activos
                </p>
              </div>

              <div className="rounded-[24px] border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
                <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Cuestionario</p>
                <p className="mt-2 text-lg font-bold text-white">{questionnaire?.titulo || 'Todavía no creado'}</p>
                <p className="mt-2 text-sm text-slate-300">
                  ID: <span className="font-semibold text-emerald-300">{questionnaire?.id || documentStatus?.cuestionarioActivoId || '-'}</span>
                </p>
                <p className="mt-1 text-sm text-slate-400">
                  {questionnaire?.dificultadObjetivo || dificultad} · {DEFAULT_TOTAL_QUESTIONS} preguntas
                </p>
              </div>
            </div>

            <div className="rounded-[24px] border border-white/10 bg-slate-900/75 p-5 backdrop-blur-xl">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Estado</p>
                  <h3 className="mt-1 text-xl font-bold text-white">{statusMessage}</h3>
                </div>
                <div className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200">
                  {polling ? 'indexando' : stage}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-300">
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">PDF</span>
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">Indexado</span>
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">Prewarm</span>
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">Partida persistida</span>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleStartGame}
                  disabled={starting || stage !== 'ready' || !session?.cuestionarioId}
                  className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {starting ? 'Arrancando...' : 'Empezar juego'}
                </button>
                <p className="text-xs text-slate-400">
                  Disponible cuando el documento esté indexado. Si ya existe una partida, se puede reanudar.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-[32px] border border-white/10 bg-white/5 p-4 shadow-[0_24px_80px_rgba(2,6,23,0.42)] backdrop-blur-xl sm:p-6">
            {stage !== 'playing' || !partida || !currentQuestion ? (
              <div className="flex min-h-[540px] flex-col justify-between rounded-[26px] border border-white/10 bg-[linear-gradient(180deg,rgba(15,23,42,0.96),rgba(2,6,23,0.98))] p-6">
                <div>
                  <div className="mb-6 inline-flex rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200">
                    Sala de juego
                  </div>
                  <h2 className="text-2xl font-black text-white sm:text-3xl">{stage === 'ready' ? 'Todo listo para empezar' : 'La partida aparecerá aquí'}</h2>
                  <p className="mt-3 text-sm leading-6 text-slate-300">
                    {stage === 'ready'
                      ? 'Pulsa en Empezar juego para cargar la primera pregunta ya persistida en la partida.'
                      : 'Cuando el backend termine el indexado, podrás abrir la partida y responder las preguntas una a una.'}
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Puntos</p>
                    <p className="mt-1 text-2xl font-black text-white">{score}</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Progreso</p>
                    <p className="mt-1 text-2xl font-black text-white">0/{DEFAULT_TOTAL_QUESTIONS}</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Tiempo</p>
                    <p className="mt-1 text-2xl font-black text-white">--</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="relative overflow-hidden rounded-[26px] border border-white/10 bg-[linear-gradient(180deg,rgba(15,23,42,0.98),rgba(2,6,23,0.98))] p-5 sm:p-6">
                <div className="absolute right-[-40px] top-[-50px] h-36 w-36 rounded-full bg-cyan-400/20 blur-3xl" />
                <div className="absolute bottom-[-40px] left-[-30px] h-40 w-40 rounded-full bg-emerald-400/15 blur-3xl" />

                <div className="relative flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Partida #{partida.partidaId}</p>
                    <h2 className="mt-1 text-2xl font-black text-white">Pregunta {currentNumber} de {total}</h2>
                    <p className="mt-1 text-sm text-slate-400">Nivel {partida.nivelActual} · multiplicador x{partida.multiplicadorActual}</p>
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Puntos</p>
                      <p className="mt-1 text-lg font-black text-cyan-300">{score}</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Restan</p>
                      <p className="mt-1 text-lg font-black text-white">{partida.preguntasRestantes}</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Tiempo</p>
                      <p className={`mt-1 text-lg font-black ${timeLeft <= 5 ? 'text-rose-300' : 'text-emerald-300'}`}>{timeLeft}s</p>
                    </div>
                  </div>
                </div>

                <div className="relative mt-5">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-lime-300 transition-all duration-300"
                      style={{ width: `${currentProgress}%` }}
                    />
                  </div>
                </div>

                <div className="relative mt-6 rounded-[24px] border border-white/10 bg-white/6 p-5 sm:p-6">
                  <div className="mb-4 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                    <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-cyan-200">{documentStatus?.nombreOriginal || documento?.nombreOriginal || 'Documento'}</span>
                    <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">{questionnaire?.titulo || 'Cuestionario'}</span>
                  </div>

                  <h3 className="text-2xl font-bold leading-tight text-white sm:text-[2rem]">
                    {currentQuestion.pregunta}
                  </h3>

                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {currentQuestion.opciones.map((option) => {
                      const isSelected = selectedOption === option.etiqueta;
                      const isCorrect = feedback?.correcta && isSelected;
                      const isWrong = feedback && !feedback.correcta && isSelected;
                      const optionClass = isCorrect
                        ? 'border-emerald-400/50 bg-emerald-500/20 text-white shadow-[0_0_0_1px_rgba(16,185,129,0.25)]'
                        : isWrong
                          ? 'border-rose-400/50 bg-rose-500/20 text-white'
                          : 'border-white/10 bg-slate-900/60 text-slate-100 hover:border-cyan-400/40 hover:bg-slate-800/80';

                      return (
                        <button
                          key={option.etiqueta}
                          type="button"
                          disabled={submitting || !!feedback}
                          onClick={() => handleAnswer(option.etiqueta)}
                          className={`group flex min-h-[96px] flex-col justify-start rounded-3xl border px-4 py-4 text-left transition-all duration-200 ${optionClass}`}
                        >
                          <span className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-sm font-black text-cyan-200 transition group-hover:scale-105">
                            {option.etiqueta}
                          </span>
                          <span className="text-sm leading-6 text-inherit">{option.texto}</span>
                        </button>
                      );
                    })}
                  </div>

                  {feedback && (
                    <div className={`mt-5 rounded-3xl border px-5 py-4 ${feedback.correcta ? 'border-emerald-400/30 bg-emerald-500/10' : 'border-rose-400/30 bg-rose-500/10'}`}>
                      <p className={`text-sm font-semibold ${feedback.correcta ? 'text-emerald-200' : 'text-rose-200'}`}>
                        {feedback.correcta ? `Correcto +${feedback.puntos} puntos` : 'Respuesta incorrecta'}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-slate-200">
                        {feedback.explicacion || 'El backend no devolvió una explicación para esta pregunta.'}
                      </p>
                    </div>
                  )}

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleTimeOut}
                      className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-200 transition hover:bg-white/10"
                    >
                      Plantarse
                    </button>
                    <button
                      type="button"
                      onClick={() => currentQuestion && narrateQuestion(currentQuestion, narrationEnabled).catch(() => undefined)}
                      className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-200 transition hover:bg-white/10"
                    >
                      Repetir voz
                    </button>
                    <span className="text-xs text-slate-500">
                      {submitting ? 'Registrando respuesta...' : 'La siguiente pregunta se carga desde la respuesta persistida por backend.'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {stage === 'finished' && partida && (
              <div className="mt-4 rounded-[26px] border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Resultado</p>
                    <h3 className="mt-1 text-2xl font-black text-white">Partida finalizada</h3>
                  </div>
                  <div className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-semibold text-emerald-200">
                    {partida.estado}
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Puntuación final</p>
                    <p className="mt-1 text-2xl font-black text-white">{partida.puntosFinales}</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Aciertos</p>
                    <p className="mt-1 text-2xl font-black text-white">
                      {partida.estado === 'COMPLETADA'
                        ? partida.totalPreguntas
                        : Math.max(partida.preguntaActualNumero - 1, 0)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Estado</p>
                    <p className="mt-1 text-2xl font-black text-white">{partida.estado}</p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleStartGame}
                    className="rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:scale-[1.01]"
                  >
                    Jugar otra vez
                  </button>
                  <button
                    type="button"
                    onClick={resetFlow}
                    className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    Empezar de cero
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}