export function getMaterialIcon(tipo: string) {
  if (tipo === 'DOCUMENTO') return '[DOC]';
  if (tipo === 'VIDEO') return '[VID]';
  if (tipo === 'ENLACE') return '[URL]';
  if (tipo === 'PRESENTACION') return '[PPT]';
  if (tipo === 'EJERCICIO') return '[EJ]';
  return '[FILE]';
}