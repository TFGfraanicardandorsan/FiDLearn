import { Link } from 'react-router-dom';

export function FidquestPromo() {
  return (
    <div className="mb-8 rounded-2xl border border-cyan-400/20 bg-gradient-to-r from-slate-950 via-slate-900 to-cyan-950 p-6 text-white shadow-lg">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-300">FiDQuest</p>
          <h3 className="mt-2 text-2xl font-bold">Sube un PDF y lanza una partida completa</h3>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Ya puedes probar el flujo real del backend: subida del PDF, espera de indexado, creación del cuestionario
            y arranque de la partida.
          </p>
        </div>
        <Link
          to="/fidquest"
          className="inline-flex items-center justify-center rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-200"
        >
          Abrir FiDQuest
        </Link>
      </div>
    </div>
  );
}
