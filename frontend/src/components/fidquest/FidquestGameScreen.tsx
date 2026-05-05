import type {
  ComodinPartidaFidquestView,
  CuestionarioFidquestView,
  FidquestDocumentoIngestaResponse,
  FidquestDocumentoStatusView,
  FidquestQuestionView,
  PartidaFidquestView,
  TipoComodinFidquest,
} from '../../types';
import type { FeedbackState, QuizStage } from './types';

interface FidquestGameScreenProps {
  stage: QuizStage;
  partida: PartidaFidquestView | null;
  currentQuestion: FidquestQuestionView | null;
  documentStatus: FidquestDocumentoStatusView | null;
  documento: FidquestDocumentoIngestaResponse | null;
  questionnaire: CuestionarioFidquestView | null;
  score: number;
  total: number;
  currentNumber: number;
  currentProgress: number;
  timeLeft: number;
  feedback: FeedbackState;
  selectedOption: string | null;
  submitting: boolean;
  finishReason: 'timeout' | 'wrong' | 'plantarse' | null;
  usedComodines: TipoComodinFidquest[];
  comodinEffect: ComodinPartidaFidquestView | null;
  usingComodin: boolean;
  onUseComodin: (tipo: TipoComodinFidquest) => void;
  onAnswer: (optionLabel: string) => void;
  onPlantarse: () => void;
  onRepeatVoice: () => void;
  onStartGame: () => void;
  onReset: () => void;
  defaultTotalQuestions: number;
}

export default function FidquestGameScreen({
  stage,
  partida,
  currentQuestion,
  documentStatus,
  documento,
  questionnaire,
  score,
  total,
  currentNumber,
  currentProgress,
  timeLeft,
  feedback,
  selectedOption,
  submitting,
  finishReason,
  usedComodines,
  comodinEffect,
  usingComodin,
  onUseComodin,
  onAnswer,
  onPlantarse,
  onRepeatVoice,
  onStartGame,
  onReset,
  defaultTotalQuestions,
}: FidquestGameScreenProps) {
  if (!partida) {
    return null;
  }

  const showQuestion = stage === 'playing' && currentQuestion;
  const comodinTipo = comodinEffect?.tipo ?? null;
  const efecto = comodinEffect?.efecto ?? {};
  const mensajeEfecto = typeof (efecto as Record<string, unknown>).mensaje === 'string'
    ? String((efecto as Record<string, unknown>).mensaje)
    : null;
  const eliminadas = Array.isArray((efecto as Record<string, unknown>).opcionesEliminadas)
    ? new Set(
        ((efecto as Record<string, unknown>).opcionesEliminadas as unknown[])
          .filter((item: unknown): item is string => typeof item === 'string')
          .map((item) => item),
      )
    : new Set<string>();
  const etiquetaCorrecta = typeof (efecto as Record<string, unknown>).etiquetaCorrecta === 'string'
    ? String((efecto as Record<string, unknown>).etiquetaCorrecta)
    : null;
  const porcentajesRaw = (efecto as Record<string, unknown>).porcentajes;
  const porcentajes = typeof porcentajesRaw === 'object' && porcentajesRaw !== null
    ? (porcentajesRaw as Record<string, number>)
    : null;
  const porcentajesOrdenados = currentQuestion && porcentajes
    ? currentQuestion.opciones
        .map((option) => ({
          etiqueta: option.etiqueta,
          valor: porcentajes[option.etiqueta],
        }))
        .filter((item) => typeof item.valor === 'number')
    : [];
  const comodinUsado = (tipo: TipoComodinFidquest) => usedComodines.includes(tipo);
  const comodinDisponible = (tipo: TipoComodinFidquest) => !comodinUsado(tipo) && !submitting && !feedback && !usingComodin;
  const estadoLabel = partida.estado === 'FALLADA'
    ? finishReason === 'timeout'
      ? 'Fallada por tiempo'
      : 'Fallada'
    : partida.estado;

  return (
    <section className="rounded-[32px] border border-white/10 bg-white/5 p-4 shadow-[0_24px_80px_rgba(2,6,23,0.42)] backdrop-blur-xl sm:p-6">
      {!showQuestion ? (
        <div className="flex min-h-[540px] flex-col justify-between rounded-[26px] border border-white/10 bg-[linear-gradient(180deg,rgba(15,23,42,0.96),rgba(2,6,23,0.98))] p-6">
          <div>
            <div className="mb-6 inline-flex rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200">
              Sala de juego
            </div>
            <h2 className="text-2xl font-black text-white sm:text-3xl">
              {stage === 'ready' ? 'Todo listo para empezar' : 'La partida aparecera aqui'}
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-300">
              {stage === 'ready'
                ? 'Pulsa en Empezar juego para cargar la primera pregunta ya persistida en la partida.'
                : 'Cuando el backend termine el indexado, podras abrir la partida y responder las preguntas una a una.'}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Puntos</p>
              <p className="mt-1 text-2xl font-black text-white">{score}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Progreso</p>
              <p className="mt-1 text-2xl font-black text-white">0/{defaultTotalQuestions}</p>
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
              <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-cyan-200">
                {documentStatus?.nombreOriginal || documento?.nombreOriginal || 'Documento'}
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
                {questionnaire?.titulo || 'Cuestionario'}
              </span>
            </div>

            <h3 className="text-2xl font-bold leading-tight text-white sm:text-[2rem]">
              {currentQuestion?.pregunta}
            </h3>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-300">
                Comodines
              </span>
              <button
                type="button"
                disabled={!comodinDisponible('CINCUENTA_POR_CIENTO')}
                onClick={() => onUseComodin('CINCUENTA_POR_CIENTO')}
                className={`rounded-full border px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] transition ${comodinUsado('CINCUENTA_POR_CIENTO') ? 'border-white/10 bg-white/5 text-slate-500 opacity-50' : comodinTipo === 'CINCUENTA_POR_CIENTO' ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-100' : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'}`}
              >
                50/50
              </button>
              <button
                type="button"
                disabled={!comodinDisponible('REVELAR_CORRECTA')}
                onClick={() => onUseComodin('REVELAR_CORRECTA')}
                className={`rounded-full border px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] transition ${comodinUsado('REVELAR_CORRECTA') ? 'border-white/10 bg-white/5 text-slate-500 opacity-50' : comodinTipo === 'REVELAR_CORRECTA' ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-100' : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'}`}
              >
                Revelar
              </button>
              <button
                type="button"
                disabled={!comodinDisponible('PORCENTAJES')}
                onClick={() => onUseComodin('PORCENTAJES')}
                className={`rounded-full border px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] transition ${comodinUsado('PORCENTAJES') ? 'border-white/10 bg-white/5 text-slate-500 opacity-50' : comodinTipo === 'PORCENTAJES' ? 'border-fuchsia-400/40 bg-fuchsia-400/10 text-fuchsia-100' : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'}`}
              >
                %
              </button>
              <span className="text-xs text-slate-500">Usados {usedComodines.length}/3</span>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {currentQuestion?.opciones.map((option) => {
                const isSelected = selectedOption === option.etiqueta;
                const isCorrect = feedback?.correcta && isSelected;
                const isWrong = feedback && !feedback.correcta && isSelected;
                const isEliminated = eliminadas.has(option.etiqueta);
                const isRevealedCorrect = !feedback && comodinTipo === 'REVELAR_CORRECTA' && etiquetaCorrecta === option.etiqueta;
                const optionClass = isCorrect
                  ? 'border-emerald-400/50 bg-emerald-500/20 text-white shadow-[0_0_0_1px_rgba(16,185,129,0.25)]'
                  : isWrong
                    ? 'border-rose-400/50 bg-rose-500/20 text-white'
                    : isEliminated
                      ? 'border-white/5 bg-white/5 text-slate-500 opacity-60'
                      : isRevealedCorrect
                        ? 'border-emerald-400/40 bg-emerald-500/10 text-white'
                    : 'border-white/10 bg-slate-900/60 text-slate-100 hover:border-cyan-400/40 hover:bg-slate-800/80';

                return (
                  <button
                    key={option.etiqueta}
                    type="button"
                    disabled={submitting || !!feedback || isEliminated}
                    onClick={() => onAnswer(option.etiqueta)}
                    className={`group flex min-h-[96px] flex-col justify-start rounded-3xl border px-4 py-4 text-left transition-all duration-200 ${optionClass}`}
                  >
                    <span className={`mb-2 inline-flex h-8 w-8 items-center justify-center rounded-full border text-sm font-black transition group-hover:scale-105 ${isEliminated ? 'border-white/5 bg-white/5 text-slate-500' : 'border-white/10 bg-white/5 text-cyan-200'}`}>
                      {option.etiqueta}
                    </span>
                    <span className={`text-sm leading-6 ${isEliminated ? 'line-through' : ''}`}>{option.texto}</span>
                  </button>
                );
              })}
            </div>

            {mensajeEfecto && (
              <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs text-slate-200">
                {mensajeEfecto}
              </div>
            )}

            {comodinTipo === 'CINCUENTA_POR_CIENTO' && eliminadas.size > 0 && (
              <div className="mt-4 rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-3 text-xs text-cyan-100">
                Se han eliminado {eliminadas.size} opciones.
              </div>
            )}

            {comodinTipo === 'REVELAR_CORRECTA' && etiquetaCorrecta && (
              <div className="mt-4 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-xs text-emerald-100">
                La respuesta correcta es la opcion {etiquetaCorrecta}.
              </div>
            )}

            {comodinTipo === 'PORCENTAJES' && porcentajesOrdenados.length > 0 && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {porcentajesOrdenados.map((item) => (
                  <div key={item.etiqueta} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                    <div className="flex items-center justify-between text-xs text-slate-200">
                      <span>Opcion {item.etiqueta}</span>
                      <span className="font-semibold text-fuchsia-200">{item.valor}%</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-fuchsia-400 via-cyan-400 to-emerald-400"
                        style={{ width: `${item.valor}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {feedback && (
              <div className={`mt-5 rounded-3xl border px-5 py-4 ${feedback.correcta ? 'border-emerald-400/30 bg-emerald-500/10' : 'border-rose-400/30 bg-rose-500/10'}`}>
                <p className={`text-sm font-semibold ${feedback.correcta ? 'text-emerald-200' : 'text-rose-200'}`}>
                  {feedback.correcta ? `Correcto +${feedback.puntos} puntos` : 'Respuesta incorrecta'}
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-200">
                  {feedback.explicacion || 'El backend no devolvio una explicacion para esta pregunta.'}
                </p>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onPlantarse}
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-200 transition hover:bg-white/10"
              >
                Plantarse
              </button>
              <button
                type="button"
                onClick={onRepeatVoice}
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
              {estadoLabel}
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Puntuacion final</p>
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
              <p className="mt-1 text-2xl font-black text-white">{estadoLabel}</p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onStartGame}
              className="rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:scale-[1.01]"
            >
              Jugar otra vez
            </button>
            <button
              type="button"
              onClick={onReset}
              className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Empezar de cero
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
