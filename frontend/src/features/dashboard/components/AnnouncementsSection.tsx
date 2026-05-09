import { Link } from 'react-router-dom';
import type { Anuncio } from '../../anuncios/types';

interface AnnouncementsSectionProps {
  recentAnuncios: Anuncio[];
}

export function AnnouncementsSection({ recentAnuncios }: AnnouncementsSectionProps) {
  return (
    <div className="rounded-xl bg-white p-5 shadow-sm dark:bg-navy-950">
      <h3 className="mb-4 text-lg font-semibold text-navy-900 dark:text-white">📢 Anuncios Recientes</h3>
      {recentAnuncios.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">No hay anuncios recientes</p>
      ) : (
        <div className="space-y-3">
          {recentAnuncios.map((a: Anuncio) => (
            <Link key={a.id} to={`/asignaturas/${a.asignaturaId}`} className="block">
              <div className="flex items-start gap-2">
                {a.importante && <span className="mt-0.5 text-xs">⚠️</span>}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-navy-900 dark:text-white">{a.titulo}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {a.asignaturaNombre} · {a.fechaCreacion ? a.fechaCreacion.substring(0, 10) : ''}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
