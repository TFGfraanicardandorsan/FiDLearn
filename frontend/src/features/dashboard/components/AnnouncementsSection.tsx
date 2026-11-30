import { Link } from 'react-router-dom';
import type { Anuncio } from '../../anuncios/types';

interface AnnouncementsSectionProps {
  recentAnuncios: Anuncio[];
}

export function AnnouncementsSection({ recentAnuncios }: AnnouncementsSectionProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-navy-900 dark:bg-navy-950 sm:p-6">
      <div className="mb-4 flex items-start justify-between gap-3"><div><h3 className="text-lg font-bold text-navy-900 dark:text-white">Últimos avisos</h3><p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Novedades de tus profesores</p></div><Link to="/anuncios" className="text-sm font-semibold text-sky-600 hover:text-sky-700 dark:text-sky-400">Ver todos →</Link></div>
      {recentAnuncios.length === 0 ? (
        <p className="rounded-xl bg-slate-50 p-4 text-sm text-gray-500 dark:bg-navy-900/60 dark:text-gray-400">No hay avisos nuevos.</p>
      ) : (
        <div className="space-y-3">
          {recentAnuncios.map((a: Anuncio) => (
            <Link key={a.id} to={`/asignaturas/${a.asignaturaId}?seccion=anuncios`} className="block rounded-xl p-2 transition hover:bg-slate-50 dark:hover:bg-navy-900"><div className="flex items-start gap-3">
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
    </section>
  );
}
