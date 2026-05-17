import type { Dispatch, SetStateAction } from 'react';
import type { Asignatura } from '../../asignaturas/types';
import type { Sala, SalaTokenResponse } from '../types';
import type { RoleBadge } from '../hooks/useSalas.types';
import type { Usuario } from '../../auth/types';

type Props = {
  asignaturas: Asignatura[];
  salas: Sala[];
  selectedSalaId: number | null;
  setSelectedSalaId: Dispatch<SetStateAction<number | null>>;
  currentAsignaturaId: number | null;
  setCurrentAsignaturaId: Dispatch<SetStateAction<number | null>>;
  salaSeleccionada: Sala | null;
  usuarioPersona: Usuario | null;
  asignacionActual: Sala['asignaciones'][number] | undefined;
  tokenResponse: SalaTokenResponse | null;
  roleBadge: RoleBadge;
  isSelectionReady: boolean;
  isModeradorToken: boolean;
  yaEstaEnReunion: boolean;
  handleToken: () => Promise<void>;
};

export default function SalasAccessControlCard({ asignaturas, salas, selectedSalaId,
  setSelectedSalaId,currentAsignaturaId,setCurrentAsignaturaId,salaSeleccionada,usuarioPersona,
  asignacionActual,tokenResponse,roleBadge,isSelectionReady,isModeradorToken,yaEstaEnReunion,handleToken }: Props) {
    
  return (
    <section className="space-y-5 rounded-3xl border border-white/5 bg-white/5 p-6 shadow-[0_20px_80px_rgba(2,6,23,0.45)]">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-400">Control de acceso</p>
        <span className="text-xs text-slate-400">{salaSeleccionada ? salaSeleccionada.estado : 'Sin sala seleccionada'}</span>
      </div>

      <div className="space-y-4">
        <label className="block text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">Asignatura</label>
        <div className="rounded-2xl border border-white/10 bg-slate-900/70 px-3 py-1">
          <select
            className="w-full bg-transparent px-1 py-2 text-sm font-medium text-white outline-none"
            value={currentAsignaturaId ?? ''}
            disabled={!asignaturas.length}
            onChange={(event) => {
              const parsed = Number(event.target.value);
              setCurrentAsignaturaId(Number.isNaN(parsed) ? null : parsed);
            }}
          >
            <option value="" disabled>
              {asignaturas.length ? 'Selecciona una asignatura' : 'Cargando asignaturas...'}
            </option>
            {asignaturas.map((asignatura) => (
              <option key={asignatura.id} value={asignatura.id}>
                {asignatura.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-4">
        <label className="block text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">Sala</label>
        <div className="rounded-2xl border border-white/10 bg-slate-900/70 px-3 py-1">
          <select
            className="w-full bg-transparent px-1 py-2 text-sm font-medium text-white outline-none"
            value={selectedSalaId ?? ''}
            onChange={(event) => setSelectedSalaId(Number(event.target.value))}
          >
            <option value="" disabled>
              Selecciona una sala
            </option>
            {salas.map((sala) => (
              <option key={sala.id} value={sala.id}>
                {sala.titulo} ({sala.estado})
              </option>
            ))}
          </select>
        </div>
      </div>

      {salaSeleccionada && (
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">Se genera el token con tu identidad</p>
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 px-3 py-3 text-sm text-slate-300">
            {usuarioPersona ? (
              <>
                <div className="flex items-baseline gap-2">
                  <span>
                    {usuarioPersona.nombre} {usuarioPersona.apellido}
                  </span>
                  <span className="text-xs uppercase tracking-[0.2em] text-slate-500">({usuarioPersona.role})</span>
                </div>
                {asignacionActual ? (
                  <p className="text-xs text-emerald-300">
                    {asignacionActual.rol} · estado {asignacionActual.estado}
                  </p>
                ) : (
                  <p className="text-xs text-amber-300">
                    No estás asignado a esta sala. Pide al docente que te agregue o elige otra sala.
                  </p>
                )}
                {tokenResponse && (
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                    {isModeradorToken ? 'Eres moderador' : 'Acceso como estudiante'}
                  </p>
                )}
              </>
            ) : (
              <p className="text-xs text-slate-500">Cargando tu asignación...</p>
            )}
          </div>
        </div>
      )}

      <div className="flex items-center gap-2">
        <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] ${roleBadge.color}`}>
          {roleBadge.label}
        </span>
        {tokenResponse && <p className="text-xs text-slate-400">Badge actualizado justo antes de iniciar Jitsi.</p>}
      </div>

      {yaEstaEnReunion && (
        <p className="text-xs text-amber-300">Ya estás dentro de esta reunión. Debes salir antes de generar otro token.</p>
      )}

      <button
        type="button"
        className="w-full rounded-2xl border border-emerald-400/50 bg-gradient-to-r from-emerald-500/90 to-emerald-400/80 px-4 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:border-slate-600 disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-400 disabled:hover:brightness-100"
        disabled={!isSelectionReady || yaEstaEnReunion}
        onClick={handleToken}
      >
        Generar token
      </button>
    </section>
  );
}
