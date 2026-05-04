import type {
  CuestionarioFidquestView,
  FidquestDocumentoIngestaResponse,
  FidquestDocumentoStatusView,
} from '../../types';

interface FidquestPreparingScreenProps {
  statusMessage: string;
  documento: FidquestDocumentoIngestaResponse | null;
  documentStatus: FidquestDocumentoStatusView | null;
  questionnaire: CuestionarioFidquestView | null;
  polling: boolean;
  onReset: () => void;
}

export default function FidquestPreparingScreen({
  statusMessage,
  documento,
  documentStatus,
  questionnaire,
  polling,
  onReset,
}: FidquestPreparingScreenProps) {
  return (
    <div className="rounded-[32px] border border-white/10 bg-white/5 p-6 shadow-[0_24px_80px_rgba(2,6,23,0.42)] backdrop-blur-xl">
      <div className="flex flex-col items-center text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-cyan-400/30 bg-cyan-400/10">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-cyan-400 border-t-transparent" />
        </div>
        <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Preparando partida</p>
        <h2 className="mt-2 text-2xl font-black text-white">{statusMessage}</h2>
        <p className="mt-3 max-w-2xl text-sm text-slate-300">
          Estamos generando chunks, indexando el documento y prewarmando la partida. Esta pantalla se actualiza automaticamente cuando todo este listo.
        </p>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-[24px] border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
          <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Documento</p>
          <p className="mt-2 text-lg font-bold text-white">
            {documento?.nombreOriginal || documentStatus?.nombreOriginal || 'Documento en preparacion'}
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
          <p className="mt-2 text-lg font-bold text-white">{questionnaire?.titulo || 'Pendiente de crear'}</p>
          <p className="mt-2 text-sm text-slate-300">
            ID: <span className="font-semibold text-emerald-300">{questionnaire?.id || documentStatus?.cuestionarioActivoId || '-'}</span>
          </p>
          <p className="mt-1 text-sm text-slate-400">Preparando preguntas y validando el material.</p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200">
          {polling ? 'indexando' : 'en cola'}
        </div>
        <button
          type="button"
          onClick={onReset}
          className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-200 transition hover:bg-white/10"
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}
