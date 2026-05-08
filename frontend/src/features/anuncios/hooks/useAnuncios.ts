import { useEffect, useState } from 'react';
import { anunciosApi } from '../api/anuncios';
import type { Anuncio } from '../types';

export default function useAnuncios() {
  const [anuncios, setAnuncios] = useState<Anuncio[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  function loadAnuncios() {
    setLoading(true);
    setError('');
    anunciosApi
      .getAllForUser()
      .then((res) => setAnuncios(res.data))
      .catch(() => setError('Error al cargar los anuncios'))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadAnuncios();
  }, []);

  return { anuncios, loading, error } as const;
}
