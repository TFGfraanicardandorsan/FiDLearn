import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { asignaturasApi, salasApi } from '@/api/endpoints';
import {
  Asignatura,
  Sala,
  SalaCreateRequest,
  SalaTokenRequest,
  SalaTokenResponse,
} from '../types';

const JITSI_SCRIPT_URL = 'https://localhost:8443/external_api.js';
const JITSI_DOMAIN = 'localhost:8443';

type ExternalJitsiApi = {
  addEventListener: (event: string, listener: () => void) => void;
  removeEventListener: (event: string, listener: () => void) => void;
  executeCommand: (command: string, ...args: unknown[]) => void;
  dispose: () => void;
};

declare global {
  interface Window {
    JitsiMeetExternalAPI?: new (
      domain: string,
      options: Record<string, unknown>
    ) => ExternalJitsiApi;
  }
}

export function SalasPage({ asignaturaId }: { asignaturaId?: number }) {
  const params = useParams<{ id?: string }>();
  const resolvedParamId = params.id ? Number(params.id) : null;
  const initialAsignaturaId =
    asignaturaId ?? (Number.isNaN(resolvedParamId ?? NaN) ? null : resolvedParamId);
  const [asignaturas, setAsignaturas] = useState<Asignatura[]>([]);
  const [salas, setSalas] = useState<Sala[]>([]);
  const [tokenResponse, setTokenResponse] = useState<SalaTokenResponse | null>(null);
  const [embedUrl, setEmbedUrl] = useState<string | null>(null);
  const [selectedSalaId, setSelectedSalaId] = useState<number | null>(null);
  const [selectedPersonaId, setSelectedPersonaId] = useState<number | null>(null);
  const [currentAsignaturaId, setCurrentAsignaturaId] = useState<number | null>(initialAsignaturaId);
  const salaSeleccionada = useMemo(
    () => salas.find((s) => s.id === selectedSalaId) ?? null,
    [salas, selectedSalaId]
  );

  const navigate = useNavigate();
  const jitsiContainerRef = useRef<HTMLDivElement>(null);
  const [jitsiReady, setJitsiReady] = useState(false);
  const [scriptState, setScriptState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [scriptError, setScriptError] = useState<string | null>(null);
  const [callClosed, setCallClosed] = useState(false);

  useEffect(() => {
    asignaturasApi.getAll().then((res) => setAsignaturas(res.data));
  }, []);

  useEffect(() => {
    if (asignaturaId && asignaturaId !== currentAsignaturaId) {
      setCurrentAsignaturaId(asignaturaId);
    } else if (!asignaturaId && resolvedParamId && resolvedParamId !== currentAsignaturaId) {
      setCurrentAsignaturaId(resolvedParamId);
    }
  }, [asignaturaId, resolvedParamId, currentAsignaturaId]);

  useEffect(() => {
    if (!currentAsignaturaId && asignaturas.length) {
      setCurrentAsignaturaId(asignaturas[0].id);
    }
  }, [asignaturas, currentAsignaturaId]);

  useEffect(() => {
    if (!currentAsignaturaId) {
      setSalas([]);
      setSelectedSalaId(null);
      setSelectedPersonaId(null);
      return;
    }
    salasApi.listarPorAsignatura(currentAsignaturaId).then((res) => {
      setSalas(res.data);
      if (res.data.length) {
        const primeraSala = res.data[0];
        setSelectedSalaId(primeraSala.id);
        if (primeraSala.asignaciones.length) {
          setSelectedPersonaId(primeraSala.asignaciones[0].personaId);
        } else {
          setSelectedPersonaId(null);
        }
      } else {
        setSelectedSalaId(null);
        setSelectedPersonaId(null);
      }
    });
  }, [currentAsignaturaId]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    if (window.JitsiMeetExternalAPI) {
      setScriptState('ready');
      setScriptError(null);
      return;
    }

    const handleLoad = () => {
      setScriptState('ready');
      setScriptError(null);
    };
    const handleError = () => {
      setScriptState('error');
      setScriptError('No se pudo cargar la API de Jitsi. Comprueba la configuración HTTPS.');
    };

    let script = document.querySelector(`script[src="${JITSI_SCRIPT_URL}"]`) as HTMLScriptElement | null;
    if (script) {
      setScriptState('loading');
      script.addEventListener('load', handleLoad);
      script.addEventListener('error', handleError);
      return () => {
        script?.removeEventListener('load', handleLoad);
        script?.removeEventListener('error', handleError);
      };
    }

    script = document.createElement('script');
    script.src = JITSI_SCRIPT_URL;
    script.async = true;
    script.addEventListener('load', handleLoad);
    script.addEventListener('error', handleError);
    document.body.appendChild(script);

    setScriptState('loading');

    return () => {
      script.removeEventListener('load', handleLoad);
      script.removeEventListener('error', handleError);
      if (script.parentElement) {
        document.body.removeChild(script);
      }
    };
  }, []);

  useEffect(() => {
    if (
      !tokenResponse ||
      scriptState !== 'ready' ||
      !jitsiContainerRef.current ||
      !window.JitsiMeetExternalAPI
    ) {
      return undefined;
    }

    const api = new window.JitsiMeetExternalAPI(JITSI_DOMAIN, {
      roomName: tokenResponse.jitsiRoom,
      parentNode: jitsiContainerRef.current,
      jwt: tokenResponse.token,
      interfaceConfigOverwrite: {
        TOOLBAR_BUTTONS: [
          'microphone',
          'camera',
          'closedcaptions',
          'desktop',
          'fullscreen',
          'fodeviceselection',
          'hangup',
          'profile',
          'chat',
          'recording',
          'livestreaming',
          // 'etherpad',
          'sharedvideo',
          'settings',
          'raisehand',
          'videoquality',
          'filmstrip',
          // 'invite',
          'feedback',
          'stats',
          'shortcuts',
          'tileview',
          'videobackgroundblur',
          // 'download',
          'help',
          'mute-everyone',
        ],
        SHOW_JITSI_WATERMARK: false,
        SHOW_WATERMARK_FOR_GUESTS: false,
        DEFAULT_REMOTE_DISPLAY_NAME: 'Estudiante',
        FILM_STRIP_MAX_HEIGHT: 120,
      },
      configOverwrite: {
        disableDeepLinking: true,
        prejoinPageEnabled: false,
        startWithAudioMuted: true,
        startWithVideoMuted: true,
      },
    });

    const handleReadyToClose = () => {
      setCallClosed(true);
      navigate('/salas');
    };
    const handleConferenceLeft = () => {
      setCallClosed(true);
      navigate('/salas');
    };
    const handleJoined = () => {
      setCallClosed(false);
      setJitsiReady(true);
    };

    api.addEventListener('readyToClose', handleReadyToClose);
    api.addEventListener('videoConferenceLeft', handleConferenceLeft);
    api.addEventListener('videoConferenceJoined', handleJoined);

    return () => {
      api.removeEventListener('readyToClose', handleReadyToClose);
      api.removeEventListener('videoConferenceLeft', handleConferenceLeft);
      api.removeEventListener('videoConferenceJoined', handleJoined);
      api.executeCommand('hangup');
      api.dispose();
      setJitsiReady(false);
      setCallClosed(false);
    };
  }, [scriptState, tokenResponse, navigate]);

  const handleToken = useCallback(async () => {
    if (!selectedSalaId || !selectedPersonaId) {
      return;
    }
    const payload: SalaTokenRequest = {
      salaId: selectedSalaId,
      personaId: selectedPersonaId,
    };
    const {
      data,
    } = await salasApi.generarToken(payload);
    const encodedToken = encodeURIComponent(data.token);
    setTokenResponse(data);
    setCallClosed(false);
    setEmbedUrl(`https://localhost:8443/${data.jitsiRoom}?jwt=${encodedToken}`);
    setScriptError(null);
  }, [selectedSalaId, selectedPersonaId]);

  const handleCopyLink = useCallback(() => {
    if (!embedUrl) {
      return;
    }
    navigator.clipboard.writeText(embedUrl);
  }, [embedUrl]);

  const handleOpenLink = useCallback(() => {
    if (!embedUrl) {
      return;
    }
    window.open(embedUrl, '_blank', 'noopener,noreferrer');
  }, [embedUrl]);

  const isSelectionReady = Boolean(selectedSalaId && selectedPersonaId);
  const meetingStatusLabel = tokenResponse
    ? 'Sala lista para tu equipo'
    : 'Genera el token para abrir la sala';
  const callCardStatusLabel = callClosed ? 'Sala cerrada' : meetingStatusLabel;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-3 rounded-3xl border border-white/5 bg-gradient-to-br from-slate-900/80 to-slate-900/40 p-6 shadow-2xl shadow-emerald-500/10">
          <p className="text-xs uppercase tracking-[0.6em] text-slate-400">Estudio</p>
          <h1 className="text-4xl font-semibold leading-tight text-white">
            Salas JWT protegidas
          </h1>
          <p className="max-w-3xl text-lg text-slate-300">
            Crea y comparte sesiones privadas con Jitsi utilizando tokens personalizados. Cuando
            cierres la sala volverás directamente a FiDLearn y nadie podrá entrar sin tu JWT.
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
            <span className="text-xs uppercase tracking-[0.4em] text-slate-400">JWT only</span>
            <span className="rounded-full border border-white/20 px-3 py-1 text-xs text-slate-200">
              API: {scriptState}
            </span>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,320px)_1fr]">
          <div className="flex flex-col gap-6">
            <section className="space-y-5 rounded-3xl border border-white/5 bg-white/5 p-6 shadow-[0_20px_80px_rgba(2,6,23,0.45)]">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-400">
                  Control de acceso
                </p>
                <span className="text-xs text-slate-400">
                  {salaSeleccionada ? salaSeleccionada.estado : 'Sin sala seleccionada'}
                </span>
              </div>
              <div className="space-y-4">
                <label className="block text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                  Asignatura
                </label>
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
                <label className="block text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                  Sala
                </label>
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
                <div className="space-y-4">
                  <label className="block text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                    Persona asignada
                  </label>
                  <div className="rounded-2xl border border-white/10 bg-slate-900/70 px-3 py-1">
                    <select
                      className="w-full bg-transparent px-1 py-2 text-sm font-medium text-white outline-none"
                      value={selectedPersonaId ?? ''}
                      disabled={salaSeleccionada.asignaciones.length === 0}
                      onChange={(event) => setSelectedPersonaId(Number(event.target.value))}
                    >
                      <option value="" disabled>
                        {salaSeleccionada.asignaciones.length === 0
                          ? 'No hay asignaciones'
                          : 'Selecciona una persona'}
                      </option>
                      {salaSeleccionada.asignaciones.map((asignacion) => (
                        <option key={asignacion.personaId} value={asignacion.personaId}>
                          {asignacion.personaNombre} ({asignacion.rol})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
              <button
                type="button"
                className={
                  'w-full rounded-2xl border border-emerald-400/50 bg-gradient-to-r from-emerald-500/90 to-emerald-400/80 px-4 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-white transition hover:brightness-110 '
                }
                disabled={!isSelectionReady}
                onClick={handleToken}
              >
                Generar token
              </button>
            </section>

            <section className="space-y-3 rounded-3xl border border-white/5 bg-gradient-to-br from-slate-900/70 to-slate-900/30 p-6">
              <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Token seguro</p>
              <div className="space-y-2">
                <p className="text-lg font-semibold text-white">{callCardStatusLabel}</p>
                {tokenResponse && (
                  <p className="text-sm text-slate-300">
                    {tokenResponse.jitsiRoom} · expira {tokenResponse.expiraEn}
                  </p>
                )}
              </div>
              <div className="space-y-2 rounded-2xl bg-black/40 px-4 py-3 text-sm text-slate-200">
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Enlace JWT</p>
                <p className="truncate text-sm text-slate-100">{embedUrl ?? 'Sin enlace generado'}</p>
              </div>
              {/* <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleOpenLink}
                  disabled={!embedUrl}
                  className="flex-1 min-w-[140px] rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-xs font-semibold uppercase tracking-[0.3em] text-white transition hover:bg-white/20 disabled:opacity-50"
                >
                  Abrir en nueva pestaña
                </button>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  disabled={!embedUrl}
                  className="flex-1 min-w-[140px] rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-xs font-semibold uppercase tracking-[0.3em] text-white transition hover:bg-white/20 disabled:opacity-50"
                >
                  Copiar enlace
                </button>
              </div>
              */}
              <p className="text-xs text-slate-400">
                Solo funciona con el JWT generado. Si pierdes el enlace, vuelve a generar el token.
              </p> 
            </section>

            <section className="space-y-3 rounded-3xl border border-white/5 bg-slate-900/70 p-6">
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Salas en esta asignatura</p>
                <span className="text-xs text-slate-400">
                  {salas.length} total
                </span>
              </div>
              <ul className="space-y-2 text-sm text-slate-200">
                {salas.map((sala) => (
                  <li
                    key={sala.id}
                    className={`flex items-center justify-between rounded-2xl px-3 py-2 text-sm transition ${
                      sala.id === selectedSalaId ? 'bg-emerald-500/20 text-white' : 'bg-white/0 text-slate-300'
                    }`}
                  >
                    <div>
                      <p className="font-semibold">{sala.titulo}</p>
                      <p className="text-xs text-slate-400">{sala.jitsiRoom}</p>
                    </div>
                    <span className="text-xs uppercase tracking-[0.2em] text-slate-400">
                      {sala.estado}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <CrearSalaForm />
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
              <div ref={jitsiContainerRef} className="h-full w-full" />
              {scriptError && (
                <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/80 text-center text-sm text-rose-300">
                  {scriptError}
                </div>
              )}
            </div>
            <p className="mt-4 text-xs text-slate-400">
              Cuando cierres la sala, volverás automáticamente al panel de salas. Jicofo solo acepta
              entradas con tu JWT.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CrearSalaForm() {
  const [tituloBase, setTituloBase] = useState('Estudio');
  const [porcentaje, setPorcentaje] = useState(30);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const payload: SalaCreateRequest = {
      asignaturaId: 1,
      profesorId: 5,
      porcentajeSalas: porcentaje,
      horaInicio: '2026-03-18T10:00:00',
      horaFin: '2026-03-18T12:00:00',
      tituloBase,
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
