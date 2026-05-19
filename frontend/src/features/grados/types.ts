export type CursoAcademico =
  | 'PRIMERO'
  | 'SEGUNDO'
  | 'TERCERO'
  | 'CUARTO'
  | 'QUINTO'
  | '2025/2026'
  | '2026/2027'
  | '2027/2028';

export interface Grado {
  id: number;
  nombre: string;
  cursoAcademico: CursoAcademico;
  centroImparticion?: string;
  asignaturaIds: number[];
}