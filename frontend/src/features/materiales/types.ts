export const EMPTY_MATERIAL_FORM: MaterialFormValues = {
  titulo: '',
  descripcion: '',
  urlRecurso: '',
  tipo: 'DOCUMENTO',
  asignaturaId: '',
};
export const MATERIAL_TYPES = ['DOCUMENTO', 'VIDEO', 'ENLACE', 'PRESENTACION', 'EJERCICIO', 'OTRO'] as const;

export interface Material {
  id: number;
  titulo: string;
  descripcion: string;
  urlRecurso: string;
  tipo: string;
  fechaCreacion: string;
  autorId: number;
  autorNombre: string;
  asignaturaId: number | null;
  asignaturaNombre: string | null;
  carpetaId: number | null;
  carpetaNombre: string | null;
}

export interface MaterialUpsertPayload extends Partial<Material> {
  titulo: string;
  descripcion: string;
  urlRecurso: string;
  tipo: string;
  asignaturaId: number | null;
}
export type MaterialType = (typeof MATERIAL_TYPES)[number];

export type MaterialFormValues = {
  titulo: string;
  descripcion: string;
  urlRecurso: string;
  tipo: MaterialType;
  asignaturaId: string;
};


