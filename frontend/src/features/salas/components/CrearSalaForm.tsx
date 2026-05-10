import { useState } from 'react';
import { salasApi } from '../api/salas';
import type { SalaCreateRequest } from '../types';

type CrearSalaFormProps = {
  isAdmin: boolean;
};

export default function CrearSalaForm({ isAdmin }: CrearSalaFormProps) {
  const [tituloBase, setTituloBase] = useState('Estudio');
  const [porcentaje, setPorcentaje] = useState(30);

  if (!isAdmin) {
    return null;
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const payload: SalaCreateRequest = {
      asignaturaId: 1,
      profesorId: 5,
      porcentajeSalas: porcentaje,
      horaInicio: '2026-03-18T10:00:00',
      horaFin: '2026-03-18T12:00:00',
      tituloBase,
      capacidadPorSala: 12,
      alumnosEstimados: 30,
    };

    const { data } = await salasApi.crear(payload);
    console.log('Salas creadas', data);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900/80 to-slate-900/30 p-6"
    >
      <div>
        <label className="text-xs uppercase tracking-[0.4em] text-slate-400">Título base</label>
        <input
          className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
          value={tituloBase}
          onChange={(e) => setTituloBase(e.target.value)}
          placeholder="Título base"
        />
      </div>
      <div>
        <label className="text-xs uppercase tracking-[0.4em] text-slate-400">Porcentaje</label>
        <input
          className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
          type="number"
          value={porcentaje}
          min={1}
          max={100}
          onChange={(e) => setPorcentaje(+e.target.value)}
        />
      </div>
      <button
        type="submit"
        className="w-full rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-white transition hover:bg-white/20"
      >
        Crear salas en bloque
      </button>
    </form>
  );
}
