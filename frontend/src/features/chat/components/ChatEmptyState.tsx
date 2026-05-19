export default function ChatEmptyState() {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center px-6">
        <div className="w-24 h-24 rounded-full bg-sky-100 dark:bg-sky-900/10 flex items-center justify-center mx-auto mb-6 shadow-inner">
          <svg className="w-12 h-12 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </div>
        <h3 className="text-2xl font-bold text-navy-900 dark:text-white mb-2 font-heading">Chat FiDLearn</h3>
        <p className="text-gray-500 dark:text-gray-400 max-w-sm font-medium">
          Envía y recibe mensajes en tiempo real. Selecciona un contacto o busca un usuario para empezar.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest bg-white dark:bg-navy-900 border border-gray-100 dark:border-navy-800 px-3 py-1.5 rounded-full shadow-sm">
            🔒 Cifrado extremo a extremo
          </span>
        </div>
      </div>
    </div>
  );
}