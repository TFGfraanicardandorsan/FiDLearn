import type { CreateHorarioTutoria } from '../types';

// Para que la fecha no se quede congelada
export function getInitialHorarioForm(): Partial<CreateHorarioTutoria> {
  return {
    titulo: '',
    diasSemana: ['MONDAY'],
    horaInicio: '09:00',
    horaFin: '10:00',
    fechaInicio: new Date().toISOString().split('T')[0],
    fechaFin: '',
    duracionMaximaMinutos: undefined,
  };
}
