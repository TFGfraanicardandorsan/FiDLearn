import type { RefObject } from 'react';
import type { Mensaje } from '../../mensajes/types';
import type { ChatGrupo } from '../types';
import type { Usuario } from '../../auth/types';
import type { KeyboardEvent } from 'react';

export interface ChatContact {
  id: string;
  isGroup: boolean;
  user?: Usuario;
  grupo?: ChatGrupo;
  name: string;
  roleColor: string;
  initials: string;
  lastMessage: Mensaje | null;
  unread: number;
}

export interface TypingInfo {
  remitenteId: number;
  remitenteNombre: string;
  destinatarioId?: number;
  chatGrupoId?: number;
}

export interface ChatMessageGroup {
  date: string;
  messages: Mensaje[];
}

export interface UseChatResult {
  me: Usuario | null;
  contacts: ChatContact[];
  selected: ChatContact | null;
  messages: Mensaje[];
  inputText: string;
  searchText: string;
  searchResults: Usuario[];
  loading: boolean;
  onlineUsers: number[];
  typingInfo: TypingInfo | null;
  allUsers: Usuario[];
  showMobileContacts: boolean;
  showCreateGroup: boolean;
  showEmojiPicker: boolean;
  emojiFavorites: string[];
  emojiRecents: string[];
  textareaRef: RefObject<HTMLTextAreaElement>;
  chatEndRef: RefObject<HTMLDivElement>;
  messageGroups: ChatMessageGroup[];
  showTyping: boolean;
  openCreateGroup: () => void;
  closeCreateGroup: () => void;
  handleGroupCreated: (newGrupo: ChatGrupo) => void;
  handleBackToContacts: () => void;
  handleSearchChange: (query: string) => void;
  clearSearch: () => void;
  selectContact: (contact: ChatContact) => void;
  startNewChat: (user: Usuario) => void;
  handleEmojiInsert: (emoji: string) => void;
  toggleEmojiPicker: () => void;
  handleInputChange: (value: string) => void;
  handleSendMessage: () => void;
  handleTyping: () => void;
  handleKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
  formatTime: (dateStr: string) => string;
  formatDate: (dateStr: string) => string;
  getInitials: (nombre: string, apellido: string) => string;
  getAvatarColor: (role: string) => string;
  isOnline: (userId: number) => boolean;
}