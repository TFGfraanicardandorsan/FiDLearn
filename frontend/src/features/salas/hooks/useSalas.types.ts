import type { Dispatch, RefObject, SetStateAction } from 'react';
import type { Asignatura } from '../../asignaturas/types';
import type { Usuario } from '../../auth/types';
import type { Sala, SalaTokenResponse } from '../types';

export type RoleBadge = {
  label: string;
  color: string;
};

export type UseSalasResult = {
  asignaturas: Asignatura[];
  salas: Sala[];
  tokenResponse: SalaTokenResponse | null;
  embedUrl: string | null;
  selectedSalaId: number | null;
  setSelectedSalaId: Dispatch<SetStateAction<number | null>>;
  currentAsignaturaId: number | null;
  setCurrentAsignaturaId: Dispatch<SetStateAction<number | null>>;
  salaSeleccionada: Sala | null;
  usuarioPersona: Usuario | null;
  asignacionActual: Sala['asignaciones'][number] | undefined;
  jitsiContainerRef: RefObject<HTMLDivElement>;
  jitsiReady: boolean;
  scriptState: 'idle' | 'loading' | 'ready' | 'error';
  scriptError: string | null;
  callClosed: boolean;
  isSelectionReady: boolean;
  meetingStatusLabel: string;
  callCardStatusLabel: string;
  isModeradorToken: boolean;
  roleBadge: RoleBadge;
  yaEstaEnReunion: boolean;
  handleToken: () => Promise<void>;
};
