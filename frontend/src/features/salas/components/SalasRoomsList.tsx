import type { Dispatch, SetStateAction } from 'react';
import type { Sala } from '../types';

type Props = {
  salas: Sala[];
  selectedSalaId: number | null;
  setSelectedSalaId: Dispatch<SetStateAction<number | null>>;
};

export default function SalasRoomsList({ salas, selectedSalaId, setSelectedSalaId }: Props) {
  return (
    <section className="space-y-3 rounded-3xl border border-white/5 bg-slate-900/70 p-6">
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Salas en esta asignatura</p>
        <span className="text-xs text-slate-400">{salas.length} total</span>
      </div>
      <ul className="space-y-2 text-sm text-slate-200">
        {salas.map((sala) => (
          <li
            key={sala.id}
            className={`flex cursor-pointer items-center justify-between rounded-2xl px-3 py-2 text-sm transition ${
              sala.id === selectedSalaId ? 'bg-emerald-500/20 text-white' : 'bg-white/0 text-slate-300 hover:bg-white/5'
            }`}
            onClick={() => setSelectedSalaId(sala.id)}
          >
            <div>
              <p className="font-semibold">{sala.titulo}</p>
              <p className="text-xs text-slate-400">{sala.jitsiRoom}</p>
            </div>
            <span className="text-xs uppercase tracking-[0.2em] text-slate-400">{sala.estado}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
