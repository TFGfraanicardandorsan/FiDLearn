import type { Stats } from '../types';

export function getCardValue(label: string, stats: Stats): number {
  switch (label) {
    case 'Cursos':
      return stats.asignaturas;
    case 'Usuarios':
      return stats.usuarios;
    case 'Clases':
      return stats.clases;
    default:
      return stats.materiales;
  }
}