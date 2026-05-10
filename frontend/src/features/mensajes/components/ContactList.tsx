import type { Usuario } from '../../auth/types';
import type { ContactInfo } from '../hooks/useMensajes';

type ContactListProps = {
  search: string;
  onSearchChange: (value: string) => void;
  contacts: ContactInfo[];
  filteredUsuarios: Usuario[];
  selectedUser: Usuario | null;
  onSelectUser: (u: Usuario) => void;
};

export default function ContactList({
  search,
  onSearchChange,
  contacts,
  filteredUsuarios,
  selectedUser,
  onSelectUser,
}: ContactListProps) {
  const formatDate = (dateStr: string) => dateStr.substring(0, 10);

  return (
    <div className="rounded-xl bg-white dark:bg-navy-950 shadow-sm flex flex-col overflow-hidden border border-gray-200 dark:border-navy-900">
      <div className="p-3 border-b border-gray-200 dark:border-navy-900">
        <input
          type="text"
          placeholder="Buscar usuario..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-gray-50 dark:bg-navy-900 px-3 py-2 text-sm text-navy-900 dark:text-white placeholder-gray-400 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors"
        />
      </div>

      {/* Search results */}
      {search && filteredUsuarios.length > 0 && (
        <div className="border-b border-gray-200 dark:border-navy-900 max-h-32 overflow-y-auto">
          {filteredUsuarios.slice(0, 5).map((u) => (
            <div
              key={'search-' + u.id}
              onClick={() => {
                onSelectUser(u);
                onSearchChange('');
              }}
              className="px-4 py-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-navy-900 text-sm"
            >
              <span className="font-medium text-navy-900 dark:text-white">{u.nombre} {u.apellido}</span>
              <span className="text-gray-500 dark:text-gray-400 ml-2">@{u.username}</span>
            </div>
          ))}
        </div>
      )}

      {/* Contact list */}
      <div className="flex-1 overflow-y-auto">
        {contacts.length === 0 && (
          <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-8 px-4">
            Busca un usuario para iniciar una conversación
          </p>
        )}
        {contacts.map((c) => {
          const isActive = selectedUser && selectedUser.id === c.user.id;
          return (
            <div
              key={c.user.id}
              onClick={() => onSelectUser(c.user)}
              className={
                'px-4 py-3 cursor-pointer border-b border-gray-100 dark:border-navy-900 transition ' +
                (isActive ? 'bg-sky-50 dark:bg-sky-900/20' : 'hover:bg-gray-50 dark:hover:bg-navy-900/50')
              }
            >
              <div className="flex items-center justify-between">
                <span className="font-medium text-sm text-navy-900 dark:text-white">
                  {c.user.nombre} {c.user.apellido}
                </span>
                {c.unread > 0 && (
                  <span className="bg-sky-500 text-white text-[10px] font-bold rounded-full px-2 py-0.5">{c.unread}</span>
                )}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">{c.lastMessage.contenido}</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{formatDate(c.lastMessage.fechaEnvio)}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
