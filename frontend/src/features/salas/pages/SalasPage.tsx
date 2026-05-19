import { useSalas } from '../hooks/useSalas';
import { messages } from '../utils/mensajesDespedida';
import { SalasAccessControlCard, SalasTokenInfoCard, SalasRoomsList, SalasAdminSection } from '../components';

type SalasPageProps = {
  asignaturaId?: number;
};

export default function SalasPage({ asignaturaId }: SalasPageProps) {
  const { asignaturas, salas, tokenResponse, embedUrl, selectedSalaId, setSelectedSalaId, currentAsignaturaId,
    setCurrentAsignaturaId, salaSeleccionada, usuarioPersona, asignacionActual, jitsiContainerRef, jitsiReady,
    scriptState, scriptError, callClosed, isSelectionReady, callCardStatusLabel, isModeradorToken, roleBadge,
    yaEstaEnReunion, handleToken } = useSalas(asignaturaId);
  const isAdmin = usuarioPersona?.role === 'ROLE_ADMIN';

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-3 rounded-3xl border border-white/5 bg-gradient-to-br from-slate-900/80 to-slate-900/40 p-6 shadow-2xl shadow-emerald-500/10">
          <h1 className="text-4xl font-semibold leading-tight text-white">Salas</h1>
          <p className="max-w-3xl text-lg text-slate-300">
            Unete a una sala para iniciar la llamada en vivo. Solo las personas asignadas a la sala podrán generar el token de acceso.
          </p>
          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-300">
            <span className="flex items-center gap-2 text-slate-200">
              <span
                className={`h-2 w-2 rounded-full ${
                  callClosed ? 'bg-rose-500' : jitsiReady ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              {callClosed ? 'Sala cerrada' : jitsiReady ? 'Sala en directo' : 'Preparando sala'}
            </span>
            <span className="rounded-full border border-white/20 px-3 py-1 text-xs text-slate-200">
              API: {scriptState}
            </span>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,320px)_1fr]">
          <div className="flex flex-col gap-6">
            <SalasAccessControlCard
              asignaturas={asignaturas}
              salas={salas}
              selectedSalaId={selectedSalaId}
              setSelectedSalaId={setSelectedSalaId}
              currentAsignaturaId={currentAsignaturaId}
              setCurrentAsignaturaId={setCurrentAsignaturaId}
              salaSeleccionada={salaSeleccionada}
              usuarioPersona={usuarioPersona}
              asignacionActual={asignacionActual}
              tokenResponse={tokenResponse}
              roleBadge={roleBadge}
              isSelectionReady={isSelectionReady}
              isModeradorToken={isModeradorToken}
              yaEstaEnReunion={yaEstaEnReunion}
              handleToken={handleToken}
            />

            <SalasTokenInfoCard
              callCardStatusLabel={callCardStatusLabel}
              tokenResponse={tokenResponse}
              embedUrl={embedUrl}
            />

            <SalasRoomsList
              salas={salas}
              selectedSalaId={selectedSalaId}
              setSelectedSalaId={setSelectedSalaId}
            />

            <SalasAdminSection isAdmin={isAdmin} />
          </div>

          <div className="relative rounded-[32px] border border-white/10 bg-slate-900/70 p-6 shadow-2xl shadow-black/30">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <p className="text-xs uppercase tracking-[0.5em] text-slate-400">Llamada en vivo</p>
                <p className="text-lg font-semibold text-white">{callCardStatusLabel}</p>
              </div>
              <span
                className={`inline-flex h-3 w-3 rounded-full ${
                  callClosed ? 'bg-rose-500' : tokenResponse ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
            </div>
            <div className="mt-6 h-[520px] rounded-2xl border border-white/10 bg-black/60 relative">
              {callClosed ? (
                <div className="min-h-[520px] flex flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-slate-900/80 p-6 text-center">
                  <p
                    className="text-2xl font-semibold text-white"
                    dangerouslySetInnerHTML={{
                      __html: messages[(navigator.language || 'en').split('-')[0]] || messages.en,
                    }}
                  />
                  <p className="text-sm text-slate-400">Gracias por usar FiDLearn</p>
                </div>
              ) : (
                <div ref={jitsiContainerRef} className="h-full w-full" />
              )}
              {scriptError && (
                <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/80 text-center text-sm text-rose-300">
                  {scriptError}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
