export function renderStars(n: number) {
  const stars = [] as string[];
  for (let i = 0; i < 5; i++) {
    stars.push(i < n ? '★' : '☆');
  }
  return stars.join('');
}

// Auxiliar estrellas para el panel de entregas
export function renderStarsEntregas(n: number) {
  const stars = [];
  for (let i = 0; i < 5; i++) {
    stars.push(i < n ? '*' : '-');
  }
  return stars.join('');
}