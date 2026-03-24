import { useEffect, useState } from 'react';
import { anunciosApi } from '../api/endpoints';
import type { Anuncio } from '../types';

export default function AnunciosPage() {
  const [anuncios, setAnuncios] = useState<Anuncio[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    anunciosApi.getAllForUser()
      .then(res => setAnuncios(res.data))
      .catch(() => setError('Error al cargar los anuncios'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-2xl mx-auto py-8">
      <h2 className="text-2xl font-bold mb-6 text-gray-900">Mis anuncios</h2>
      {loading && <div className="py-8 text-center">Cargando...</div>}
      {error && <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      {!loading && anuncios.length === 0 && (
        <p className="rounded-xl bg-white p-8 text-center text-gray-500 shadow-sm">No tienes anuncios relevantes</p>
      )}
      <div className="space-y-4">
        {anuncios.map(a => {
          let destino = '';
          if (a.esGeneral) destino = 'Todos los usuarios';
          else if (a.gradoNombre) destino = 'Grado: ' + a.gradoNombre;
          else if (a.grupoNombre) destino = 'Grupo: ' + a.grupoNombre;
          else if (a.asignaturaNombre) destino = 'Asignatura: ' + a.asignaturaNombre;
          return (
            <div key={a.id} className={'rounded-xl bg-white p-5 shadow-sm ' + (a.importante ? 'border-l-4 border-amber-400' : '')}>
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-semibold text-gray-900">{a.importante ? '[!] ' : ''}{a.titulo}</h4>
                  <p className="text-xs text-gray-400">{a.autorNombre} - {new Date(a.fechaCreacion).toLocaleString('es-ES')}</p>
                  <span className="text-xs text-indigo-600 font-medium">{destino}</span>
                </div>
              </div>
              <p className="mt-2 text-sm text-gray-600 whitespace-pre-wrap">{a.contenido}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
