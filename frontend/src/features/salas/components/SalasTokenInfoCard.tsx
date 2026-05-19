import type { SalaTokenResponse } from '../types';

type Props = {
  callCardStatusLabel: string;
  tokenResponse: SalaTokenResponse | null;
  embedUrl: string | null;
};

export default function SalasTokenInfoCard({ callCardStatusLabel, tokenResponse, embedUrl }: Props) {
  return (
    <section className="space-y-3 rounded-3xl border border-white/5 bg-gradient-to-br from-slate-900/70 to-slate-900/30 p-6">
      <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Token seguro</p>
      <div className="space-y-2">
        <p className="text-lg font-semibold text-white">{callCardStatusLabel}</p>
        {tokenResponse && <p className="text-sm text-slate-300">{tokenResponse.jitsiRoom} · expira {tokenResponse.expiraEn}</p>}
      </div>
      <div className="space-y-2 rounded-2xl bg-black/40 px-4 py-3 text-sm text-slate-200">
        <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Enlace JWT</p>
        <p className="truncate text-sm text-slate-100">{embedUrl ?? 'Sin enlace generado'}</p>
      </div>
      <p className="text-xs text-slate-400">Solo funciona con el JWT generado. Si pierdes el enlace, vuelve a generar el token.</p>
    </section>
  );
}
