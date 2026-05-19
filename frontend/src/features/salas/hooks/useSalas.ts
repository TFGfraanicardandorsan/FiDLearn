import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import type { Asignatura } from '../../asignaturas/types';
import { asignaturasApi } from '../../asignaturas/api/asignaturas';
import { JITSI_BASE_URL, JITSI_DOMAIN, JITSI_SCRIPT_URL } from '../../../config/env';
import type { Sala, SalaTokenRequest, SalaTokenResponse } from '../types';
import { salasApi } from '../api/salas';
import { usuariosApi } from '../../auth/api/endpointsApi';
import type { Usuario } from '../../auth/types';
import { toolbarButtons as baseToolbarButtons } from '../utils/toolbarButtons';
import type { UseSalasResult } from './useSalas.types';

type ExternalJitsiApi = {
  addEventListener: (event: string, listener: (payload?: unknown) => void) => void;
  removeEventListener: (event: string, listener: (payload?: unknown) => void) => void;
  executeCommand: (command: string, ...args: unknown[]) => void;
  dispose: () => void;
};

declare global {
  interface Window {
    JitsiMeetExternalAPI?: new (domain: string, options: Record<string, unknown>) => ExternalJitsiApi;
  }
}


export function useSalas(asignaturaId?: number): UseSalasResult {
  const params = useParams<{ id?: string }>();
  const resolvedParamId = params.id ? Number(params.id) : null;
  const initialAsignaturaId = asignaturaId ?? (Number.isNaN(resolvedParamId ?? NaN) ? null : resolvedParamId);

  const [asignaturas, setAsignaturas] = useState<Asignatura[]>([]);
  const [salas, setSalas] = useState<Sala[]>([]);
  const [tokenResponse, setTokenResponse] = useState<SalaTokenResponse | null>(null);
  const [embedUrl, setEmbedUrl] = useState<string | null>(null);
  const [selectedSalaId, setSelectedSalaId] = useState<number | null>(null);
  const [currentAsignaturaId, setCurrentAsignaturaId] = useState<number | null>(initialAsignaturaId);
  const [usuarioPersona, setUsuarioPersona] = useState<Usuario | null>(null);
  const [jitsiReady, setJitsiReady] = useState(false);
  const [scriptState, setScriptState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [scriptError, setScriptError] = useState<string | null>(null);
  const [callClosed, setCallClosed] = useState(false);
  const jitsiContainerRef = useRef<HTMLDivElement>(null);
  const jitsiApiRef = useRef<ExternalJitsiApi | null>(null);

  const salaSeleccionada = useMemo(
    () => salas.find((sala) => sala.id === selectedSalaId) ?? null,
    [salas, selectedSalaId]
  );
  const asignacionActual = salaSeleccionada?.asignaciones.find((asignacion: Sala['asignaciones'][number]) =>
    usuarioPersona ? asignacion.personaId === usuarioPersona.id : false
  );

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

  useEffect(() => {
    asignaturasApi.getAll().then((res) => setAsignaturas(res.data));
  }, []);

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
              jitsiApiRef.current.executeCommand('hangup');
              jitsiApiRef.current.dispose();
            }
          } catch {
            /* ignore */
          }
          try {
            if (jitsiContainerRef.current) {
              jitsiContainerRef.current.innerHTML = '';
            }
          } catch {
            /* ignore */
          }
          setJitsiReady(false);
        }
      } catch {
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
    if (!tokenResponse || scriptState !== 'ready' || !jitsiContainerRef.current || !window.JitsiMeetExternalAPI) {
      return undefined;
    }

    const isModeradorToken = Boolean(tokenResponse.moderador);
    const toolbarButtons = [...baseToolbarButtons];

    if (isModeradorToken) {
      toolbarButtons.push('recording');
    }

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
          disableSelfRecording: !isModeradorToken,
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
      try {
        api.executeCommand('hangup');
      } catch {
        /* ignore */
      }
      try {
        api.dispose();
      } catch {
        /* ignore */
      }
      if (jitsiContainerRef.current) {
        jitsiContainerRef.current.innerHTML = '';
      }
      setJitsiReady(false);
    };

    const handleConferenceLeft = () => {
      void notificarEstadoSesion(false);
      setCallClosed(true);
      try {
        api.executeCommand('hangup');
      } catch {
        /* ignore */
      }
      try {
        api.dispose();
      } catch {
        /* ignore */
      }
      if (jitsiContainerRef.current) {
        jitsiContainerRef.current.innerHTML = '';
      }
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
      } catch {
        /* ignore */
      }

      try {
        api.executeCommand('hangup');
      } catch {
        /* ignore */
      }

      try {
        api.dispose();
      } catch {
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
    const payload: SalaTokenRequest = {
      salaId: selectedSalaId,
      personaId,
    };

    try {
      const { data } = await salasApi.generarToken(payload);
      setTokenResponse(data);
      setCallClosed(false);
      setEmbedUrl(`${JITSI_BASE_URL}/${data.jitsiRoom}?jwt=${encodeURIComponent(data.token)}`);
    } catch (error: any) {
      const message = error?.response?.data?.message || 'No se pudo generar el token de la sala';
      setScriptError(message);
      console.error('Error al generar token', error);
    }
  }, [selectedSalaId, usuarioPersona, asignacionActual]);

  const isSelectionReady = Boolean(selectedSalaId && usuarioPersona && Boolean(asignacionActual));
  const yaEstaEnReunion = asignacionActual?.estado === 'UNIDO';
  const meetingStatusLabel = tokenResponse ? 'Sala lista para tu equipo' : 'Genera el token para abrir la sala';
  const callCardStatusLabel = callClosed ? 'Sala cerrada' : meetingStatusLabel;
  const isModeradorToken = Boolean(tokenResponse?.moderador);
  const roleBadge = tokenResponse
    ? isModeradorToken
      ? { label: 'Moderador', color: 'border-emerald-400 bg-emerald-500/20 text-emerald-300' }
      : { label: 'Alumno', color: 'border-sky-400 bg-sky-500/20 text-sky-300' }
    : { label: 'Sin token', color: 'border-amber-400 bg-amber-500/20 text-amber-300' };

  return { asignaturas, salas, tokenResponse, embedUrl, selectedSalaId, setSelectedSalaId, currentAsignaturaId,
    setCurrentAsignaturaId, salaSeleccionada, usuarioPersona, asignacionActual, jitsiContainerRef, jitsiReady,
    scriptState, scriptError, callClosed, isSelectionReady, meetingStatusLabel, callCardStatusLabel,
    isModeradorToken, roleBadge, yaEstaEnReunion, handleToken };
}
