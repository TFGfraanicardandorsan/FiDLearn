interface FidquestHeaderProps {
  userName?: string | null;
  title: string;
  description: string;
  narrationEnabled: boolean;
  onToggleNarration: () => void;
}

export default function FidquestHeader({
  userName,
  title,
  description,
  narrationEnabled,
  onToggleNarration,
}: FidquestHeaderProps) {
  return (
    <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-3xl">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-cyan-200">
          <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_20px_rgba(103,232,249,0.8)]" />
          FiDQuest demo
        </div>
        <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">{description}</p>
      </div>

      <div className="grid min-w-[240px] grid-cols-2 gap-3 text-sm">
        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
          <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Jugador</p>
          <p className="mt-1 font-semibold text-white">{userName || 'Invitado'}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
          <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Narracion</p>
          <button
            type="button"
            onClick={onToggleNarration}
            className="mt-1 font-semibold text-cyan-300 transition hover:text-cyan-200"
          >
            {narrationEnabled ? 'Activada' : 'Desactivada'}
          </button>
        </div>
      </div>
    </div>
  );
}
