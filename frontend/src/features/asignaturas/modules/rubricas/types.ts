export interface Rubrica {
  id: number;
  nombre: string;
  descripcion: string;
  tareaId: number;
  tareaTitulo: string;
  criterios: CriterioRubrica[];
}

export interface CriterioRubrica {
  id?: number;
  nombre: string;
  descripcion: string;
  puntuacionMaxima: number;
  orden?: number;
  nivelExcelente: string;
  nivelBueno: string;
  nivelSuficiente: string;
  nivelInsuficiente: string;
}