import { LOGRO_CATEGORY_LABELS, type LogroFilter } from '../types';

type LogrosFiltersProps = {
  categories: readonly LogroFilter[];
  filter: LogroFilter;
  onChange: (filter: LogroFilter) => void;
}

export default function LogrosFilters({ categories, filter, onChange }: LogrosFiltersProps) {
  return (
    <div className="mb-6 flex flex-wrap gap-2">
      {categories.map(function (category) {
        const isActive = filter === category;

        return (
          <button
            key={category}
            type="button"
            onClick={function () {
              onChange(category);
            }}
            className={'rounded-lg px-4 py-2 text-sm font-medium transition ' +
              (isActive
                ? 'bg-sky-500 text-white shadow-md'
                : 'border border-gray-200 bg-white text-navy-700 hover:bg-gray-100 dark:border-navy-800 dark:bg-navy-900 dark:text-gray-300 dark:hover:bg-navy-800')}
          >
            {LOGRO_CATEGORY_LABELS[category]}
          </button>
        );
      })}
    </div>
  );
}