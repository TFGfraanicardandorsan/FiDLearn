type Props = {
  search: string;
  loading: boolean;
  isAdmin: boolean;
  onSearchChange: (v: string) => void;
  onSearch: () => void;
  onOpenCsvModal: () => void;
};

export default function UsuariosSearchBar({ search, loading, isAdmin,
  onSearchChange, onSearch,onOpenCsvModal }: Props) {
    
  return (
    <div className="mb-4 flex gap-2">
      <input
        type="text"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onSearch();
        }}
        placeholder="Buscar usuarios..."
        disabled={loading}
        className="flex-1 rounded-lg border border-gray-300 px-3 py-2 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 dark:border-navy-700 dark:bg-navy-900 dark:text-white transition disabled:opacity-50"
      />
      <button
        onClick={onSearch}
        disabled={loading}
        className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium hover:bg-gray-200 transition dark:bg-navy-900 dark:text-gray-200 dark:hover:bg-navy-800 disabled:opacity-50"
      >
        Buscar
      </button>
      {isAdmin && (
        <button
          onClick={onOpenCsvModal}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-white hover:bg-sky-600 transition shadow-sm disabled:opacity-50"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
          Importar CSV
        </button>
      )}
    </div>
  );
}
