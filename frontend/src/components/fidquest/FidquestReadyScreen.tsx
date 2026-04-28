import type {
  CuestionarioFidquestView,
  FidquestDocumentoIngestaResponse,
  FidquestDocumentoStatusView,
} from '../../types';

interface FidquestReadyScreenProps {
  statusMessage: string;
  documento: FidquestDocumentoIngestaResponse | null;
  documentStatus: FidquestDocumentoStatusView | null;
  questionnaire: CuestionarioFidquestView | null;
  onStartGame: () => void;
  starting: boolean;
  canStart: boolean;
}

const tips = [
  'Responde rapido para mantener el multiplicador de puntos.',
  'Cada nivel sube la dificultad de las preguntas.',
  'Si fallas una pregunta, la partida termina.',
  'Puedes plantarte para asegurar la puntuacion acumulada.',
];

export default function FidquestReadyScreen({
  statusMessage,
  documento,
  documentStatus,
  questionnaire,
  onStartGame,
  starting,
  canStart,
}: FidquestReadyScreenProps) {
  return (
    <div className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
      <section className="rounded-[28px] border border-white/10 bg-white/6 p-5 shadow-[0_24px_80px_rgba(2,6,23,0.35)] backdrop-blur-xl sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Empezar juego</p>
            <h2 className="mt-2 text-2xl font-black text-white">Preguntas listas para jugar</h2>
            <p className="mt-2 text-sm text-slate-300">{statusMessage}</p>
          </div>
          <div className="h-12 w-12 rounded-full border border-cyan-400/30 bg-cyan-400/10 p-2">
            <div className="h-full w-full animate-spin rounded-full border-4 border-cyan-400 border-t-transparent" />
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-white/10 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.22em] text-slate-400">
            <span>Cargando preguntas</span>
            <span>{documentStatus?.estadoIndexacion || documento?.estadoIndexacion || 'listo'}</span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-lime-300" />
          </div>
          <p className="mt-3 text-sm text-slate-400">
            Se estan preparando los bloques de preguntas y validando el contexto del documento.
          </p>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="rounded-[20px] border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Documento</p>
            <p className="mt-2 text-lg font-bold text-white">
              {documento?.nombreOriginal || documentStatus?.nombreOriginal || 'Documento listo'}
            </p>
            <p className="mt-2 text-sm text-slate-300">
              {documentStatus?.chunksGenerados ?? documento?.chunksGenerados ?? 0} chunks generados
            </p>
          </div>
          <div className="rounded-[20px] border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Cuestionario</p>
            <p className="mt-2 text-lg font-bold text-white">{questionnaire?.titulo || 'Cuestionario'}</p>
            <p className="mt-2 text-sm text-slate-300">ID: {questionnaire?.id || documentStatus?.cuestionarioActivoId || '-'}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onStartGame}
            disabled={starting || !canStart}
            className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {starting ? 'Arrancando...' : 'Empezar juego'}
          </button>
          <p className="text-xs text-slate-400">Inicia la partida cuando estes listo.</p>
        </div>
      </section>

      <section className="rounded-[28px] border border-white/10 bg-white/5 p-5 backdrop-blur-xl sm:p-6">
        <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Tips de juego</p>
        <h3 className="mt-2 text-xl font-bold text-white">Haz que cada ronda cuente</h3>
        <p className="mt-2 text-sm text-slate-300">
          Mientras se prepara la partida, recuerda estas claves para subir tu puntuacion.
        </p>
        <div className="mt-4 space-y-3">
          {tips.map((tip) => (
            <div key={tip} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3">
              <span className="mt-1 inline-flex h-2 w-2 rounded-full bg-cyan-300" />
              <p className="text-sm text-slate-200">{tip}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
