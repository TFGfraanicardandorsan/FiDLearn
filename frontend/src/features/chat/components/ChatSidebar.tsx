import type { ChatContact } from '../hooks/useChat.types';
import type { Usuario } from '../../auth/types';

type ChatSidebarProps = {
  me: Usuario | null;
  contacts: ChatContact[];
  selectedId: string | null;
  showMobileContacts: boolean;
  searchText: string;
  searchResults: Usuario[];
  onCreateGroup: () => void;
  onSearchChange: (query: string) => void;
  onClearSearch: () => void;
  onSelectContact: (contact: ChatContact) => void;
  onStartNewChat: (user: Usuario) => void;
  getAvatarColor: (role: string) => string;
  getInitials: (nombre: string, apellido: string) => string;
  formatDate: (dateStr: string) => string;
  isOnline: (userId: number) => boolean;
};

export default function ChatSidebar({
  me,
  contacts,
  selectedId,
  showMobileContacts,
  searchText,
  searchResults,
  onCreateGroup,
  onSearchChange,
  onClearSearch,
  onSelectContact,
  onStartNewChat,
  getAvatarColor,
  getInitials,
  formatDate,
  isOnline,
}: ChatSidebarProps) {
  return (
    <div className={'flex flex-col bg-white dark:bg-navy-950 border-r border-gray-200 dark:border-navy-900 ' +
      (showMobileContacts ? 'w-full lg:w-96' : 'hidden lg:flex lg:w-96')}>

      <div className="px-4 py-3 bg-gray-50 dark:bg-navy-900/50 flex items-center gap-3">
        <div className={'w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-inner ' + (me ? getAvatarColor(me.role) : 'bg-gray-500')}>
          {me ? getInitials(me.nombre, me.apellido) : '?'}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-navy-900 dark:text-white text-sm truncate">
            {me ? me.nombre + ' ' + me.apellido : 'Chat'}
          </h3>
          <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">En línea</p>
        </div>
        <button
          onClick={onCreateGroup}
          className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition"
          title="Crear grupo de chat"
        >
          <svg className="w-5 h-5 text-gray-600 dark:text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
        <span className="text-lg" title="Chat FiDLearn">💬</span>
      </div>

      <div className="px-3 py-2 bg-white dark:bg-navy-950 border-b border-gray-100 dark:border-navy-900">
        <div className="flex items-center bg-gray-100 dark:bg-navy-900 rounded-lg px-3 py-2 border border-transparent focus-within:border-sky-500 transition-all">
          <svg className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Buscar o iniciar un nuevo chat"
            value={searchText}
            onChange={function (e) { onSearchChange(e.target.value); }}
            className="bg-transparent text-sm text-navy-900 dark:text-white placeholder-gray-400 outline-none w-full"
          />
          {searchText && (
            <button
              onClick={onClearSearch}
              className="text-gray-400 hover:text-navy-900 dark:hover:text-white ml-1"
            >✕</button>
          )}
        </div>
      </div>

      {searchResults.length > 0 && (
        <div className="border-b border-gray-200 dark:border-navy-900 bg-white dark:bg-navy-950 max-h-64 overflow-y-auto">
          <p className="px-4 py-1.5 text-[10px] font-bold text-sky-600 dark:text-sky-400 uppercase tracking-widest bg-gray-50 dark:bg-navy-900/50">Nuevo chat</p>
          {searchResults.map(function (u) {
            return (
              <div
                key={'s-' + u.id}
                onClick={function () { onStartNewChat(u); }}
                className="flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-gray-50 dark:hover:bg-navy-900 transition"
              >
                <div className="relative">
                  <div className={'w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-sm ' + getAvatarColor(u.role)}>
                    {getInitials(u.nombre, u.apellido)}
                  </div>
                  {isOnline(u.id) && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-navy-950 rounded-full" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-navy-900 dark:text-white truncate">{u.nombre} {u.apellido}</p>
                  <p className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">@{u.username} · {u.role.replace('ROLE_', '')}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex-1 overflow-y-auto bg-white dark:bg-navy-950">
        {contacts.length === 0 && !searchText && (
          <div className="flex flex-col items-center justify-center h-full px-6 text-center">
            <div className="text-5xl mb-4 opacity-50">💬</div>
            <h4 className="text-navy-900 dark:text-white font-bold mb-1">Inicia una conversación</h4>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Busca un usuario arriba para comenzar a chatear
            </p>
          </div>
        )}
        {contacts.map(function (contact) {
          const active = selectedId === contact.id;
          return (
            <div
              key={contact.id}
              onClick={function () { onSelectContact(contact); }}
              className={'flex items-center gap-3 px-4 py-3 cursor-pointer transition border-b border-gray-50 dark:border-navy-900/50 ' +
                (active
                  ? 'bg-sky-50 dark:bg-sky-900/10 border-l-4 border-l-sky-500'
                  : 'hover:bg-gray-50 dark:hover:bg-navy-900/30 border-l-4 border-l-transparent')}
            >
              <div className="relative flex-shrink-0">
                <div className={'w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm ' + contact.roleColor}>
                  {contact.initials}
                </div>
                {(!contact.isGroup && contact.user ? isOnline(contact.user.id) : false) && (
                  <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                    {contact.name}
                  </h4>
                  {contact.lastMessage && (
                    <span className={'text-[10px] uppercase font-bold flex-shrink-0 ml-2 ' +
                      (contact.unread > 0 ? 'text-sky-600 dark:text-sky-400' : 'text-gray-400 dark:text-gray-500')}>
                      {formatDate(contact.lastMessage.fechaEnvio)}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between mt-0.5">
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate flex items-center gap-1">
                    {contact.lastMessage && me && contact.lastMessage.remitenteId === me.id && (
                      <span className={'flex-shrink-0 ' + (contact.lastMessage.leido ? 'text-sky-500' : 'text-gray-400')}>
                        {contact.lastMessage.leido ? '✓✓' : '✓'}
                      </span>
                    )}
                    {contact.lastMessage ? contact.lastMessage.contenido : 'Sin mensajes aún'}
                  </p>
                  {contact.unread > 0 && (
                    <span className="ml-2 flex-shrink-0 bg-sky-500 text-white text-[10px] rounded-full h-5 min-w-[20px] flex items-center justify-center px-1.5 font-bold shadow-sm">
                      {contact.unread}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}