import type { Logro } from '../types';
import LogroCard from './LogroCard';

export default function LogrosGrid({ logros }: { logros:Logro[] }) {
    
  if (logros.length === 0) {
    return (
      <p className="py-8 text-center text-gray-500 dark:text-gray-400">No hay logros en esta categoría</p>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {logros.map(function (logro) {
        return <LogroCard key={logro.id} logro={logro} />;
      })}
    </div>
  );
}