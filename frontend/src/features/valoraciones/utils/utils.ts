export function renderStars(n: number) {
  const stars = [] as string[];
  for (let i = 0; i < 5; i++) {
    stars.push(i < n ? '★' : '☆');
  }
  return stars.join('');
}