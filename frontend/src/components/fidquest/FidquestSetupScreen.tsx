import type { FormEvent } from 'react';
import type { Asignatura, DificultadFidquest } from '../../types';

interface FidquestSetupScreenProps {
  loadingAsignaturas: boolean;
  asignaturas: Asignatura[];
  selectedAsignatura: Asignatura | null;
  asignaturaId: string;
  onAsignaturaChange: (value: string) => void;
  file: File | null;
  onFileChange: (file: File | null) => void;
  titulo: string;
  onTituloChange: (value: string) => void;
  dificultad: DificultadFidquest;
  onDificultadChange: (value: DificultadFidquest) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  uploading: boolean;
  onReset: () => void;
}

export default function FidquestSetupScreen({
  loadingAsignaturas,
  asignaturas,
  selectedAsignatura,
  asignaturaId,
  onAsignaturaChange,
  file,
  onFileChange,
  titulo,
  onTituloChange,
  dificultad,
  onDificultadChange,
  onSubmit,
  uploading,
  onReset,
}: FidquestSetupScreenProps) {
  return (
    <section className="rounded-[28px] border border-white/10 bg-white/6 p-5 shadow-[0_24px_80px_rgba(2,6,23,0.35)] backdrop-blur-xl sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">Preparar partida</h2>
          <p className="text-sm text-slate-400">Elige el documento y deja que el backend haga el resto.</p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-200 transition hover:bg-white/10"
        >
          Reiniciar
        </button>
      </div>

      {loadingAsignaturas ? (
        <div className="rounded-2xl border border-white/10 bg-slate-900/60 px-4 py-8 text-center text-sm text-slate-300">
          Cargando asignaturas...
        </div>
      ) : (
        <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2 rounded-3xl border border-dashed border-cyan-400/30 bg-slate-900/70 p-5 transition hover:border-cyan-300/60 hover:bg-slate-900">
            <label className="block cursor-pointer">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-white">Archivo PDF</p>
                  <p className="text-xs text-slate-400">Elige un archivo para extraer texto, indexarlo y generar el cuestionario.</p>
                </div>
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                  {file ? file.name : 'Seleccionar archivo'}
                </span>
              </div>
              <input
                type="file"
                accept="application/pdf"
                className="mt-4 block w-full text-sm text-slate-300 file:mr-4 file:rounded-full file:border-0 file:bg-cyan-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-cyan-400"
                onChange={(event) => onFileChange(event.target.files?.[0] || null)}
              />
            </label>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-200">Titulo del cuestionario</label>
            <input
              type="text"
              value={titulo}
              onChange={(event) => onTituloChange(event.target.value)}
              placeholder="Tema de examen, resumen o bloque"
              className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/60"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-200">Asignatura</label>
            <select
              value={asignaturaId}
              onChange={(event) => onAsignaturaChange(event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400/60"
            >
              <option value="">Selecciona una asignatura</option>
              {asignaturas.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nombre}
                </option>
              ))}
            </select>
            {selectedAsignatura && (
              <p className="mt-2 text-xs text-slate-500">{selectedAsignatura.descripcion || 'Sin descripcion'}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-200">Dificultad estimada</label>
            <select
              value={dificultad}
              onChange={(event) => onDificultadChange(event.target.value as DificultadFidquest)}
              className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400/60"
            >
              <option value="FACIL">Facil</option>
              <option value="MEDIA">Media</option>
              <option value="DIFICIL">Dificil</option>
            </select>
          </div>

          <div className="md:col-span-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-slate-400">
              El backend generara 12 preguntas y guardara la partida con preguntas persistidas.
            </div>
            <button
              type="submit"
              disabled={uploading}
              className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {uploading ? 'Preparando...' : 'Subir y preparar'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
