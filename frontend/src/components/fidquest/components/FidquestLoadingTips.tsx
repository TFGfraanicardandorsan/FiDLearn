type FidquestLoadingTipsProps = {
  statusMessage?: string;
  tip: string;
};

export default function FidquestLoadingTips({ statusMessage, tip }: FidquestLoadingTipsProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[500px] gap-8">
      <div className="flex flex-col items-center gap-4">
        <div className="h-24 w-24 rounded-full border-4 border-cyan-400/30 bg-cyan-400/10 p-3">
          <div className="h-full w-full animate-spin rounded-full border-4 border-cyan-400 border-t-transparent" />
        </div>
        <p className="text-sm text-slate-300 animate-pulse">
          {statusMessage || 'Preparando tu partida...'}
        </p>
      </div>
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-white/10 bg-slate-900/70 px-6 py-4">
          <p className="text-sm text-slate-200 text-center">{tip}</p>
        </div>
      </div>
    </div>
  );
}