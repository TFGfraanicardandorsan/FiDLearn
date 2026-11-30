import api from '../../../api/client';

export interface InstitucionPublica {
  codigo: string;
  nombre: string;
  nombreCorto?: string | null;
  colorPrimario?: string | null;
  logoUrl?: string | null;
  /** Proveedores SSO configurados para esta instalación */
  sso: ('google' | 'microsoft')[];
}

export const institucionApi = {
  actual: () => api.get<InstitucionPublica>('/auth/institucion'),
};
