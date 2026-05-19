import useAnuncios from '../hooks/useAnuncios';
import AnuncioCard from '../components/AnuncioCard';

export default function AnunciosPage() {
  const { anuncios, loading, error } = useAnuncios();

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Mis anuncios</h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Comunicados y noticias relevantes para tu perfil
        </p>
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
          <p className="text-gray-500 dark:text-gray-400 font-medium">
            No tienes anuncios relevantes en este momento
          </p>
        </div>
      )}

      <div className="space-y-4">
        {anuncios.map((anuncio) => (
          <AnuncioCard key={anuncio.id} anuncio={anuncio} />
        ))}
      </div>
    </div>
  );
}
