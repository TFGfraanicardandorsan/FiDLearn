import type { CuestionarioFidquestView, FidquestDocumentoIngestaResponse, FidquestDocumentoStatusView } from '../../types';
import { GAME_TIPS } from './constants/gameTips';
import { useReadyScreen } from '../../hooks/useReadyScreen';

interface FidquestReadyScreenProps {
  statusMessage: string;
  documento: FidquestDocumentoIngestaResponse | null;
  documentStatus: FidquestDocumentoStatusView | null;
  questionnaire: CuestionarioFidquestView | null;
  onStartGame: () => void;
  starting: boolean;
  canStart: boolean;
}

export default function FidquestReadyScreen({ statusMessage, documento,
  documentStatus,questionnaire, onStartGame, starting, canStart }: FidquestReadyScreenProps) {

  const { gameStarted, visibleTipIndex, startGame} = useReadyScreen(onStartGame);

  // Vista de carga con tips rotando
  if (gameStarted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] gap-8">
        <div className="flex flex-col items-center gap-4">
          <div className="h-24 w-24 rounded-full border-4 border-cyan-400/30 bg-cyan-400/10 p-3">
            <div className="h-full w-full animate-spin rounded-full border-4 border-cyan-400 border-t-transparent" />
          </div>
          <p className="text-sm text-slate-300 animate-pulse">{statusMessage || 'Preparando tu partida...'}</p>
        </div>
        <div className="w-full max-w-md">
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 px-6 py-4">
            <p className="text-sm text-slate-200 text-center">{GAME_TIPS[visibleTipIndex]}</p>
          </div>
        </div>
      </div>
    );
  }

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
            onClick={startGame}
            disabled={starting || !canStart}
            className={`rounded-full px-6 py-3 text-sm font-semibold transition ${
              !starting && canStart
                ? 'bg-white text-slate-950 hover:bg-slate-100 hover:shadow-lg hover:shadow-white/50 cursor-pointer'
                : 'bg-white text-slate-950 disabled:cursor-not-allowed disabled:opacity-50'
            }`}
          >
            {starting ? 'Cargando' : 'Empezar juego'}
          </button>
          <p className="text-xs text-slate-400">Inicia la partida cuando estes listo.</p>
        </div>
      </section>
    </div>
  );
}
