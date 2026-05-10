import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { asignaturasApi, salasApi } from '@/api/endpoints';
import { Asignatura, Sala, SalaCreateRequest, SalaTokenRequest,SalaTokenResponse} from '../types';
import { usuariosApi } from '../features/auth/api/endpointsApi';
import type {Usuario} from '../features/auth/types';

const JITSI_SCRIPT_URL = 'https://localhost:8443/external_api.js';
const JITSI_DOMAIN = 'localhost:8443';

type ExternalJitsiApi = {
  addEventListener: (event: string, listener: (payload?: any) => void) => void;
  removeEventListener: (event: string, listener: (payload?: any) => void) => void;
  executeCommand: (command: string, ...args: unknown[]) => void;
  dispose: () => void;
};

declare global {
  interface Window {
    JitsiMeetExternalAPI?: new ( domain: string, options: Record<string, unknown>) => ExternalJitsiApi;
  }
}

export default function SalasPage({ asignaturaId }: { asignaturaId?: number }) {
  const params = useParams<{ id?: string }>();
  const resolvedParamId = params.id ? Number(params.id) : null;
  const initialAsignaturaId = asignaturaId ?? (Number.isNaN(resolvedParamId ?? NaN) ? null : resolvedParamId);
  const [asignaturas, setAsignaturas] = useState<Asignatura[]>([]);
  const [salas, setSalas] = useState<Sala[]>([]);
  const [tokenResponse, setTokenResponse] = useState<SalaTokenResponse | null>(null);
  const [embedUrl, setEmbedUrl] = useState<string | null>(null);
  const [selectedSalaId, setSelectedSalaId] = useState<number | null>(null);
  const [currentAsignaturaId, setCurrentAsignaturaId] = useState<number | null>(initialAsignaturaId);
  const salaSeleccionada = useMemo(
    () => salas.find((s) => s.id === selectedSalaId) ?? null,
    [salas, selectedSalaId]
  );
  const [usuarioPersona, setUsuarioPersona] = useState<Usuario | null>(null);
  const asignacionActual = salaSeleccionada?.asignaciones.find((asignacion) => usuarioPersona ? asignacion.personaId === usuarioPersona.id : false);
  const jitsiContainerRef = useRef<HTMLDivElement>(null);
  const jitsiApiRef = useRef<ExternalJitsiApi | null>(null);
  const [jitsiReady, setJitsiReady] = useState(false);
  const [scriptState, setScriptState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [scriptError, setScriptError] = useState<string | null>(null);
  const [callClosed, setCallClosed] = useState(false);
  const notificarEstadoSesion = useCallback(async (estaUnido: boolean) => {
    if (!selectedSalaId || !usuarioPersona?.id) {
      return;
    }

    try {
      if (estaUnido) {
        await salasApi.marcarIngreso({ salaId: selectedSalaId, personaId: usuarioPersona.id });
      } else {
        await salasApi.marcarSalida({ salaId: selectedSalaId, personaId: usuarioPersona.id });
      }
    } catch (error) {
      console.warn('No se pudo actualizar el estado de la sesión de Jitsi', error);
    }
  }, [selectedSalaId, usuarioPersona?.id]);
  const messages: Record<string, string> = {
    en: 'Thanks for joining the call.',
    es: 'Gracias por unirte a la llamada.',
  };

  useEffect(() => {
    asignaturasApi.getAll().then((res) => setAsignaturas(res.data));
  }, []);

  // Listen for postMessage events from the Jitsi iframe to detect termination earlier
  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      try {
        const payload = typeof ev.data === 'string' ? ev.data : JSON.stringify(ev.data || '');
        if (!payload) return;
        if (/readyToClose|terminated|the meeting has been terminated|endConferenceForAll|videoConferenceLeft/i.test(payload)) {
          void notificarEstadoSesion(false);
          setCallClosed(true);
          try {
            if (jitsiApiRef.current) {
              jitsiApiRef.current.executeCommand && jitsiApiRef.current.executeCommand('hangup');
              jitsiApiRef.current.dispose && jitsiApiRef.current.dispose();
            }
          } catch (e) {
            /* ignore */
          }
          try {
            if (jitsiContainerRef.current) jitsiContainerRef.current.innerHTML = '';
          } catch (e) {
            /* ignore */
          }
          setJitsiReady(false);
        }
      } catch (e) {
        /* ignore */
      }
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [notificarEstadoSesion]);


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
      return;
    }
    salasApi.listarPorAsignatura(currentAsignaturaId).then((res) => {
      setSalas(res.data);
      console.log('Salas cargadas', res.data);
        if (res.data.length) {
          setSelectedSalaId(res.data[0].id);
        } else {
          setSelectedSalaId(null);
      }
    });
  }, [currentAsignaturaId]);

  useEffect(() => {
    usuariosApi
      .me()
      .then((res) => setUsuarioPersona(res.data))
      .catch(() => setUsuarioPersona(null));
  }, []);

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
      if (script) {
        script.removeEventListener('load', handleLoad);
        script.removeEventListener('error', handleError);
        if (script.parentElement) {
          document.body.removeChild(script);
        }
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
    
    // const api = new window.JitsiMeetExternalAPI(JITSI_DOMAIN, {
    //   roomName: tokenResponse.jitsiRoom,
    //   parentNode: jitsiContainerRef.current,
    //   jwt: tokenResponse.token,
    //   interfaceConfigOverwrite: {
    //     TOOLBAR_BUTTONS: [
    //       'microphone',
    //       'camera',
    //       'closedcaptions',
    //       'desktop',
    //       'fullscreen',
    //       'fodeviceselection',
    //       'hangup',
    //       'profile',
    //       'chat',
    //       'recording',
    //       // 'localRecording',
    //       // 'livestreaming',
    //       // 'etherpad',
    //       'sharedvideo',
    //       'settings',
    //       'raisehand',
    //       'videoquality',
    //       'filmstrip',
    //       // 'invite',
    //       'feedback',
    //       'stats',
    //       'shortcuts',
    //       'tileview',
    //       'videobackgroundblur',
    //       // 'download',
    //       'help',
    //       'mute-everyone',
    //     ],
    //     FILM_STRIP_MAX_HEIGHT: 120,
    //   },
    //   configOverwrite: {
    //     disableDeepLinking: true,
    //     prejoinPageEnabled: false,
    //     startWithAudioMuted: true,
    //     startWithVideoMuted: true,
    //   },
    // });
    // jitsiApiRef.current = api;
// Asumiendo que tu tokenResponse te dice si es moderador:
// Creamos la lista de botones base
let toolbarButtons = [
  'microphone',
  'camera',
  'closedcaptions',
  'desktop',
  'fullscreen',
  'fodeviceselection',
  'hangup',
  'profile',
  'chat',
  'sharedvideo',
  'settings',
  'raisehand',
  'videoquality',
  'filmstrip',
  'feedback',
  'stats',
  'shortcuts',
  'tileview',
  'videobackgroundblur',
  'mute-everyone',
];

// Solo añadimos grabación si es moderador
if (isModeradorToken) {
  toolbarButtons.push('recording');
}

// Inicializamos la API de Jitsi
const api = new window.JitsiMeetExternalAPI(JITSI_DOMAIN, {
  roomName: tokenResponse.jitsiRoom,
  parentNode: jitsiContainerRef.current,
  jwt: tokenResponse.token,
  interfaceConfigOverwrite: {
    TOOLBAR_BUTTONS: toolbarButtons,
    FILM_STRIP_MAX_HEIGHT: 120,
  },
  configOverwrite: {
    localRecording: {
      disableSelfRecording: !isModeradorToken
  },
    disableDeepLinking: true,
    prejoinPageEnabled: false,
    startWithAudioMuted: true,
    startWithVideoMuted: true,
  },
});

jitsiApiRef.current = api;

    const handleReadyToClose = () => {
      void notificarEstadoSesion(false);
      setCallClosed(true);
      // attempt to auto-close any 'meeting terminated' modal in the parent DOM
      try {
        api.executeCommand && api.executeCommand('hangup');
      } catch (e) {
        /* ignore */
      }
      try {
        api.dispose && api.dispose();
      } catch (e) {
        /* ignore */
      }
      if (jitsiContainerRef.current) jitsiContainerRef.current.innerHTML = '';
      setJitsiReady(false);
    };
    const handleConferenceLeft = () => {
      void notificarEstadoSesion(false);
      setCallClosed(true);
      // attempt to auto-close any 'meeting terminated' modal in the parent DOM
      try {
        api.executeCommand && api.executeCommand('hangup');
      } catch (e) {
        /* ignore */
      }
      try {
        api.dispose && api.dispose();
      } catch (e) {
        /* ignore */
      }
      if (jitsiContainerRef.current) jitsiContainerRef.current.innerHTML = '';
      setJitsiReady(false);
    };
    const handleJoined = () => {
      void notificarEstadoSesion(true);
      setCallClosed(false);
      setJitsiReady(true);
    };

    api.addEventListener('readyToClose', handleReadyToClose); 
    api.addEventListener('videoConferenceLeft', handleConferenceLeft);
    api.addEventListener('videoConferenceJoined', handleJoined);
   
    return () => {
      try {
        api.removeEventListener('readyToClose', handleReadyToClose);
        api.removeEventListener('videoConferenceLeft', handleConferenceLeft);
        api.removeEventListener('videoConferenceJoined', handleJoined);
      } catch (e) {
        /* ignore */
      }
      try {
        api.executeCommand && api.executeCommand('hangup');
      } catch (e) {
        /* ignore */
      }
      try {
        api.dispose && api.dispose();
      } catch (e) {
        /* ignore */
      }
      jitsiApiRef.current = null;
      setJitsiReady(false);
      setCallClosed(false);
    };
  }, [scriptState, tokenResponse, notificarEstadoSesion]);


  const handleToken = useCallback(async () => {
    const personaId = usuarioPersona?.id;
    if (!selectedSalaId || !personaId || !asignacionActual) {
      return;
    }
    setScriptError(null);
    console.log('Solicitando token', {
      salaId: selectedSalaId,
      personaId,
      salaSeleccionadaJitsi: salaSeleccionada?.jitsiRoom,
      asignacionActual,
    });
    const payload: SalaTokenRequest = {
      salaId: selectedSalaId,
      personaId,
    };
    try {
      const {
        data,
      } = await salasApi.generarToken(payload);
      console.log('Token generado', data);
      const encodedToken = encodeURIComponent(data.token);
      setTokenResponse(data);
      setCallClosed(false);
      setEmbedUrl(`https://localhost:8443/${data.jitsiRoom}?jwt=${encodedToken}`);
    } catch (error: any) {
      const message = error?.response?.data?.message || 'No se pudo generar el token de la sala';
      setScriptError(message);
      console.error('Error al generar token', error);
    }
  }, [selectedSalaId, usuarioPersona, asignacionActual, salaSeleccionada?.jitsiRoom]);

  const estaAsignado = Boolean(asignacionActual);
  const yaEstaEnReunion = asignacionActual?.estado === 'UNIDO';
  const isSelectionReady = Boolean(selectedSalaId && usuarioPersona && estaAsignado);
  const meetingStatusLabel = tokenResponse
    ? 'Sala lista para tu equipo'
    : 'Genera el token para abrir la sala';
  const callCardStatusLabel = callClosed ? 'Sala cerrada' : meetingStatusLabel;
  const isModeradorToken = Boolean(tokenResponse?.moderador);
  const roleBadge = tokenResponse
    ? isModeradorToken
      ? { label: 'Moderador', color: 'border-emerald-400 bg-emerald-500/20 text-emerald-300' }
      : { label: 'Alumno', color: 'border-sky-400 bg-sky-500/20 text-sky-300' }
    : { label: 'Sin token', color: 'border-amber-400 bg-amber-500/20 text-amber-300' };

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
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                    Se genera el token con tu identidad
                  </p>
                  <div className="rounded-2xl border border-white/10 bg-slate-900/70 px-3 py-3 text-sm text-slate-300">
                    {usuarioPersona ? (
                      <>
                        <div className="flex items-baseline gap-2">
                          <span>
                            {usuarioPersona.nombre} {usuarioPersona.apellido}
                          </span>
                          <span className="text-xs uppercase tracking-[0.2em] text-slate-500">
                            ({usuarioPersona.role})
                          </span>
                        </div>
                        {estaAsignado ? (
                          <p className="text-xs text-emerald-300">
                            {asignacionActual?.rol} · estado {asignacionActual?.estado}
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
                <span
                  className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] ${roleBadge.color}`}
                >
                  {roleBadge.label}
                </span>
                {tokenResponse && (
                  <p className="text-xs text-slate-400">Badge actualizado justo antes de iniciar Jitsi.</p>
                )}
              </div>
              {yaEstaEnReunion && (
                <p className="text-xs text-amber-300">
                  Ya estás dentro de esta reunión. Debes salir antes de generar otro token.
                </p>
              )}
              <button
                type="button"
                className={
                  'w-full rounded-2xl border border-emerald-400/50 bg-gradient-to-r from-emerald-500/90 to-emerald-400/80 px-4 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:border-slate-600 disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-400 disabled:hover:brightness-100 '
                }
                disabled={!isSelectionReady || yaEstaEnReunion}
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
            {/* ADMIN */}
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
              {callClosed ? (
                <div className="min-h-[520px] flex flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-slate-900/80 text-center p-6">
                  <p
                    className="text-2xl font-semibold text-white"
                    dangerouslySetInnerHTML={{
                      __html:
                        messages[(navigator.language || 'en').split('-')[0]] ||
                        messages['en'],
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

//ADMIN COMPONENT - SOLO PARA TESTEO DE CREACION DE SALAS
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
      capacidadPorSala:12,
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
