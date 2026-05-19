import EmojiPicker, { Theme } from 'emoji-picker-react';
import type { KeyboardEvent, RefObject } from 'react';
import type { Mensaje } from '../../mensajes/types';
import type { Usuario } from '../../auth/types';
import type { ChatContact, ChatMessageGroup, TypingInfo } from '../hooks/useChat.types';
import ChatEmptyState from './ChatEmptyState';

type ChatConversationViewProps = {
  selected: ChatContact | null;
  me: Usuario | null;
  messages: Mensaje[];
  messageGroups: ChatMessageGroup[];
  typingInfo: TypingInfo | null;
  showTyping: boolean;
  showMobileContacts: boolean;
  showEmojiPicker: boolean;
  emojiFavorites: string[];
  emojiRecents: string[];
  inputText: string;
  textareaRef: RefObject<HTMLTextAreaElement>;
  chatEndRef: RefObject<HTMLDivElement>;
  formatTime: (dateStr: string) => string;
  formatDate: (dateStr: string) => string;
  getInitials: (nombre: string, apellido: string) => string;
  isOnline: (userId: number) => boolean;
  onBack: () => void;
  onToggleEmojiPicker: () => void;
  onEmojiInsert: (emoji: string) => void;
  onInputChange: (value: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
  onSendMessage: () => void;
  handleTyping: () => void;
};

export default function ChatConversationView({
  selected,
  me,
  messages,
  messageGroups,
  typingInfo,
  showTyping,
  showMobileContacts,
  showEmojiPicker,
  emojiFavorites,
  emojiRecents,
  inputText,
  textareaRef,
  chatEndRef,
  formatTime,
  formatDate,
  getInitials,
  isOnline,
  onBack,
  onToggleEmojiPicker,
  onEmojiInsert,
  onInputChange,
  onKeyDown,
  onSendMessage,
  handleTyping,
}: ChatConversationViewProps) {
  return (
    <div className={'flex-1 flex flex-col bg-gray-100 dark:bg-navy-900/20 ' +
      (showMobileContacts ? 'hidden lg:flex' : 'flex')}>
      {!selected ? (
        <ChatEmptyState />
      ) : (
        <>
          <div className="px-4 py-3 bg-white dark:bg-navy-950 border-b border-gray-200 dark:border-navy-900 flex items-center gap-3 shadow-sm transition-colors">
            <button
              onClick={onBack}
              className="lg:hidden p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-navy-900 transition"
            >
              <svg className="w-5 h-5 text-navy-900 dark:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <div className="relative">
              <div className={'w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm ' + selected.roleColor}>
                {getInitials(selected.name, '')}
              </div>
              {(!selected.isGroup && selected.user ? isOnline(selected.user.id) : false) && (
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-gray-900 dark:text-white text-sm truncate">
                {selected.name}
              </h4>
              <p className="text-[10px] leading-none mt-1">
                {showTyping ? (
                  <span className="text-emerald-500 font-medium">escribiendo...</span>
                ) : (!selected.isGroup && selected.user ? isOnline(selected.user.id) : false) ? (
                  <span className="text-emerald-500">en línea</span>
                ) : (
                  <span className="text-gray-400 dark:text-gray-500 font-bold uppercase tracking-tighter">desconectado</span>
                )}
              </p>
            </div>

            <div className="flex items-center gap-1">
              <span className="text-xs text-gray-400 dark:text-gray-500">
                {selected.isGroup ? 'Grupo de Asignatura' : selected.user?.role.replace('ROLE_', '')}
              </span>
            </div>
          </div>

          <div
            className="flex-1 overflow-y-auto px-4 py-4 bg-gray-50/50 dark:bg-navy-900/10"
            style={{
              backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'20\' height=\'20\' viewBox=\'0 0 20 20\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'%230EA5E9\' fill-opacity=\'0.03\' fill-rule=\'evenodd\'%3E%3Ccircle cx=\'3\' cy=\'3\' r=\'1\'/%3E%3C/g%3E%3C/svg%3E")',
            }}
          >
            {messages.length === 0 && (
              <div className="flex items-center justify-center h-full">
                <div className="bg-white dark:bg-gray-800 rounded-xl px-6 py-4 shadow-sm text-center">
                  <div className="text-3xl mb-2">👋</div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    ¡Envía tu primer mensaje a {selected.name}!
                  </p>
                </div>
              </div>
            )}

            {messageGroups.map(function (group) {
              return (
                <div key={group.date}>
                  <div className="flex justify-center my-3">
                    <span className="bg-white dark:bg-gray-700 text-gray-500 dark:text-gray-300 text-xs px-3 py-1 rounded-lg shadow-sm font-medium">
                      {formatDate(group.date)}
                    </span>
                  </div>

                  {group.messages.map(function (message) {
                    const isMine = !!me && message.remitenteId === me.id;
                    return (
                      <div key={message.id} className={'flex mb-2 ' + (isMine ? 'justify-end' : 'justify-start')}>
                        <div className={'relative max-w-[85%] lg:max-w-[70%] px-4 py-2 rounded-2xl text-sm shadow-sm ' +
                          (isMine
                            ? 'bg-sky-500 text-white rounded-br-sm'
                            : 'bg-white dark:bg-navy-950 text-navy-900 dark:text-white rounded-bl-sm border border-gray-100 dark:border-navy-900')
                        }>
                          {selected.isGroup && !isMine && (
                            <p className="text-xs font-semibold text-indigo-500 dark:text-indigo-400 mb-0.5">
                              {message.remitenteNombre}
                            </p>
                          )}
                          <p className="break-words whitespace-pre-wrap">{message.contenido}</p>
                          <div className="flex items-center justify-end gap-1 mt-0.5 -mb-0.5">
                            <span className="text-[10px] text-gray-400 dark:text-gray-500">
                              {formatTime(message.fechaEnvio)}
                            </span>
                            {isMine && !selected.isGroup && (
                              <span className={'text-[10px] ' + (message.leido ? 'text-blue-500' : 'text-gray-400')}>
                                {message.leido ? '✓✓' : '✓'}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}

            {showTyping && (
              <div className="flex justify-start mb-1">
                <div className="bg-white dark:bg-gray-800 rounded-lg rounded-tl-none px-4 py-2 shadow-sm">
                  {selected?.isGroup && typingInfo && (
                    <p className="text-xs text-indigo-500 font-medium mb-1">{typingInfo.remitenteNombre}</p>
                  )}
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          <div className="px-4 py-3 bg-white dark:bg-navy-950 border-t border-gray-200 dark:border-navy-900 transition-colors">
            <div className="flex items-end gap-3">
              <div className="relative mb-0.5">
                <button
                  className="p-2.5 rounded-full hover:bg-gray-100 dark:hover:bg-navy-900 transition flex-shrink-0 text-gray-500 dark:text-sky-400"
                  title="Emojis"
                  type="button"
                  onClick={onToggleEmojiPicker}
                >
                  <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </button>

                {showEmojiPicker && (
                  <div
                    id="emoji-picker-popup"
                    className="animate-fade-in absolute z-50 shadow-2xl rounded-2xl border border-gray-200 dark:border-navy-800 bg-white dark:bg-navy-950 overflow-hidden"
                    style={{ left: 0, bottom: '70px', width: 320, maxHeight: 400 }}
                  >
                    {(emojiFavorites.length > 0 || emojiRecents.length > 0) && (
                      <div className="px-4 py-3 border-b border-gray-100 dark:border-navy-900 flex gap-3 bg-gray-50/50 dark:bg-navy-900/30">
                        {emojiFavorites.length > 0 && (
                          <div>
                            <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-tighter mb-1">Favoritos</div>
                            <div className="flex gap-2 flex-wrap">
                              {emojiFavorites.map(function (emoji) {
                                return (
                                  <button key={emoji} className="text-xl hover:scale-125 transition-transform" onClick={function () { onEmojiInsert(emoji); }}>
                                    {emoji}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                        {emojiRecents.length > 0 && (
                          <div>
                            <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-tighter mb-1">Recientes</div>
                            <div className="flex gap-2 flex-wrap">
                              {emojiRecents.map(function (emoji) {
                                return (
                                  <button key={emoji} className="text-xl hover:scale-125 transition-transform" onClick={function () { onEmojiInsert(emoji); }}>
                                    {emoji}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    <EmojiPicker
                      theme={Theme.AUTO}
                      onEmojiClick={function (emoji) { onEmojiInsert(emoji.emoji); }}
                      width={320}
                      height={300}
                      previewConfig={{ showPreview: false }}
                      searchDisabled={false}
                      skinTonesDisabled={false}
                      lazyLoadEmojis={true}
                      autoFocusSearch={false}
                      allowExpandReactions={false}
                      className="w-full"
                    />
                  </div>
                )}
              </div>

              <div className="flex-1 relative">
                <textarea
                  ref={textareaRef}
                  value={inputText}
                  onChange={function (event) {
                    onInputChange(event.target.value);
                    handleTyping();
                  }}
                  onKeyDown={onKeyDown}
                  placeholder={selected.isGroup ? 'Mensaje al grupo...' : 'Escribe un mensaje...'}
                  rows={1}
                  className="w-full px-4 py-3 pr-16 rounded-2xl resize-none border border-gray-200 dark:border-navy-800 bg-white dark:bg-navy-950 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-shadow min-h-[52px] max-h-32 shadow-sm"
                  style={{ overflowY: 'auto' }}
                />

                <div className="absolute right-3 bottom-2 flex gap-1 text-[10px] text-gray-400 dark:text-gray-500 select-none pointer-events-none">
                  <span>Enter para enviar</span>
                  <span className="opacity-60">•</span>
                  <span>Shift+Enter para salto</span>
                </div>
              </div>

              <button
                onClick={onSendMessage}
                disabled={!inputText.trim()}
                className="shrink-0 px-5 py-3 bg-sky-500 hover:bg-sky-600 disabled:bg-gray-300 dark:disabled:bg-gray-700 text-white rounded-2xl font-semibold shadow-lg shadow-sky-500/20 transition-all active:scale-[0.98]"
                title="Enviar mensaje"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 3.5A1.5 1.5 0 013.5 2h.428a1.5 1.5 0 011.412 1.018l2.81 8.43 7.058 2.353a.75.75 0 01.167 1.34l-9 5a.75.75 0 01-1.08-.724l.74-5.923L2 3.5z" />
                </svg>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}