import { Link } from 'react-router-dom';
import type { CardConfig } from '../types';

export function StatsCard({ card }: {card: CardConfig}) {
  return (
    <Link
      to={card.to}
      className="rounded-xl border border-transparent bg-white p-5 shadow-sm transition hover:border-sky-200 hover:shadow-md dark:bg-navy-950 dark:hover:border-navy-800"
    >
      <div className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg ${card.color}`}>
        <span className="text-lg font-bold text-white">{card.value}</span>
      </div>
      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{card.label}</p>
      <p className="mt-1 text-3xl font-bold text-navy-900 dark:text-white">{card.value}</p>
    </Link>
  );
}
