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
    <div className="max-w-2xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Mis anuncios</h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Comunicados y noticias relevantes para tu perfil</p>
      </div>

      {loading && (
        <div className="py-12 flex justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-500 border-t-transparent" />
        </div>
      )}

      {error && (
        <div className="mb-6 rounded-lg bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-700 dark:text-red-400 border border-red-100 dark:border-red-900/50">
          <strong>Error:</strong> {error}
        </div>
      )}

      {!loading && anuncios.length === 0 && (
        <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
          <div className="text-4xl mb-3 opacity-50">📢</div>
          <p className="text-gray-500 dark:text-gray-400 font-medium">No tienes anuncios relevantes en este momento</p>
        </div>
      )}
      <div className="space-y-4">
        {anuncios.map(a => {
          let destino = '';
          if (a.esGeneral) destino = 'Todos los usuarios';
          else if (a.gradoNombre) destino = 'Grado: ' + a.gradoNombre;
          else if (a.grupoNombre) destino = 'Grupo: ' + a.grupoNombre;
          else if (a.asignaturaNombre) destino = 'Asignatura: ' + a.asignaturaNombre;
          return (
            <div key={a.id} className={'rounded-xl bg-white dark:bg-navy-950 p-6 shadow-sm border border-gray-100 dark:border-navy-900 transition-all hover:shadow-md ' + (a.importante ? 'border-l-4 border-l-sky-500 dark:border-l-sky-500' : 'border-l-4 border-l-transparent')}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    {a.importante && <span className="text-[10px] font-bold uppercase py-0.5 px-1.5 rounded bg-sky-100 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800">Prioridad</span>}
                    <h4 className="font-bold text-navy-900 dark:text-white">{a.titulo}</h4>
                  </div>
                  <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">{a.autorNombre} · {new Date(a.fechaCreacion).toLocaleString('es-ES')}</p>
                  <div className="mt-2 text-[10px] font-bold text-sky-600 dark:text-sky-400 uppercase tracking-tighter bg-sky-50 dark:bg-sky-900/20 px-2 py-1 rounded inline-block border border-sky-100 dark:border-sky-900/50">{destino}</div>
                </div>
              </div>
              <p className="mt-4 text-sm text-navy-900 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">{a.contenido}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
