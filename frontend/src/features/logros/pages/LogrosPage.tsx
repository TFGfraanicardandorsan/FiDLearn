import { useLogros } from '../hooks/useLogros';
import LogrosHeader from '../components/LogrosHeader';
import LogrosFilters from '../components/LogrosFilters';
import LogrosGrid from '../components/LogrosGrid';

export default function LogrosPage() {
  const { loading, filter, setFilter, categories, filteredLogros, summary } = useLogros();

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Logros e Insignias</h2>
        <p className="text-gray-500 dark:text-gray-400">Desbloquea logros completando actividades en la plataforma</p>
      </div>

      <LogrosHeader
        obtenidos={summary.obtenidos}
        total={summary.total}
        porcentaje={summary.porcentaje}
      />

      <LogrosFilters
        categories={categories}
        filter={filter}
        onChange={setFilter}
      />

      <LogrosGrid logros={filteredLogros} />
    </div>
  );
}