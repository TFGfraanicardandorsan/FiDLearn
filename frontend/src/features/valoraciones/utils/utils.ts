export function renderStars(n: number) {
  const stars = [] as string[];
  for (let i = 0; i < 5; i++) {
    stars.push(i < n ? '★' : '☆');
  }
  return stars.join('');
}

export function formatDate(d: string) {
  if (!d) return '';
  try { return new Date(d).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }); }
  catch (e) { return d; }
}
