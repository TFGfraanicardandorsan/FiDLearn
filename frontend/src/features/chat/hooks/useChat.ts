import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import SockJS from 'sockjs-client';
import Stomp from 'stompjs';
import { chatGruposApi } from '../api/chatApi';
import type { ChatGrupo } from '../types';
import { mensajesApi } from '../../mensajes/api/mensajes';
import type { Mensaje } from '../../mensajes/types';
import { usuariosApi } from '../../auth/api/endpointsApi';
import type { Usuario } from '../../auth/types';
import type { ChatContact, ChatMessageGroup, TypingInfo, UseChatResult } from './useChat.types';

function getInitials(nombre: string, apellido: string) {
  return ((nombre || '?').charAt(0) + (apellido || '').charAt(0)).toUpperCase();
}

function getAvatarColor(role: string) {
  if (role === 'GRUPO') return 'bg-indigo-600';
  if (role === 'ROLE_ADMIN') return 'bg-red-500';
  if (role === 'ROLE_PROFESOR') return 'bg-emerald-500';
  return 'bg-blue-500';
}

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return 'Hoy';
  if (d.toDateString() === yesterday.toDateString()) return 'Ayer';

  const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const diff = today.getTime() - d.getTime();
  if (diff < 7 * 24 * 60 * 60 * 1000) return days[d.getDay()];

  return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
}

function groupMessagesByDate(msgs: Mensaje[]): ChatMessageGroup[] {
  const groups: ChatMessageGroup[] = [];
  let currentDate = '';

  msgs.forEach(function (m) {
    const dateKey = m.fechaEnvio.substring(0, 10);
    if (dateKey !== currentDate) {
      currentDate = dateKey;
      groups.push({ date: dateKey, messages: [m] });
    } else {
      groups[groups.length - 1].messages.push(m);
    }
  });

  return groups;
}

function buildContacts(meData: Usuario, allMsgs: Mensaje[], users: Usuario[], grupos: ChatGrupo[]): ChatContact[] {
  const map: Record<string, ChatContact> = {};

  grupos.forEach(function (g) {
    map['g_' + g.id] = {
      id: 'g_' + g.id,
      isGroup: true,
      grupo: g,
      name: g.nombre,
      roleColor: getAvatarColor('GRUPO'),
      initials: getInitials(g.nombre, ''),
      lastMessage: null,
      unread: 0,
    };
  });

  allMsgs.forEach(function (m) {
    if (m.chatGrupoId) {
      const gId = 'g_' + m.chatGrupoId;
      if (!map[gId]) return;
      if (!map[gId].lastMessage || m.fechaEnvio > map[gId].lastMessage!.fechaEnvio) {
        map[gId].lastMessage = m;
      }
    } else {
      const contactId = m.remitenteId === meData.id ? m.destinatarioId : m.remitenteId;
      if (!contactId) return;
      const cId = 'u_' + contactId;
      const contactName = m.remitenteId === meData.id ? m.destinatarioNombre : m.remitenteNombre;

      if (!map[cId]) {
        const usr = users.find(function (u) { return u.id === contactId; });
        map[cId] = {
          id: cId,
          isGroup: false,
          user: usr || { id: contactId as number, username: '', nombre: contactName as string, apellido: '', email: '', telefono: '', role: '', puntuacion: 0, avatar: null, easyReadingMode: false } as Usuario,
          name: usr ? usr.nombre + ' ' + usr.apellido : (contactName || 'Desconocido'),
          roleColor: getAvatarColor(usr ? usr.role : ''),
          initials: getInitials(contactName || '?', usr ? usr.apellido : ''),
          lastMessage: m,
          unread: 0,
        };
      } else if (m.fechaEnvio > map[cId].lastMessage!.fechaEnvio) {
        map[cId].lastMessage = m;
      }

      if (!m.leido && m.destinatarioId === meData.id) {
        map[cId].unread++;
      }
    }
  });

  return Object.values(map).sort(function (a, b) {
    if (!a.lastMessage) return 1;
    if (!b.lastMessage) return -1;
    return a.lastMessage.fechaEnvio > b.lastMessage.fechaEnvio ? -1 : 1;
  });
}

export default function useChat(): UseChatResult {
  const [me, setMe] = useState<Usuario | null>(null);
  const [contacts, setContacts] = useState<ChatContact[]>([]);
  const [selected, setSelected] = useState<ChatContact | null>(null);
  const [messages, setMessages] = useState<Mensaje[]>([]);
  const [inputText, setInputText] = useState('');
  const [searchText, setSearchText] = useState('');
  const [searchResults, setSearchResults] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [onlineUsers, setOnlineUsers] = useState<number[]>([]);
  const [typingInfo, setTypingInfo] = useState<TypingInfo | null>(null);
  const [allUsers, setAllUsers] = useState<Usuario[]>([]);
  const [showMobileContacts, setShowMobileContacts] = useState(true);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [emojiFavorites] = useState<string[]>([]);
  const [emojiRecents, setEmojiRecents] = useState<string[]>([]);

  const textareaRef = useRef<HTMLTextAreaElement>(null as unknown as HTMLTextAreaElement);
  const chatEndRef = useRef<HTMLDivElement>(null as unknown as HTMLDivElement);
  const stompClientRef = useRef<any>(null);
  const typingTimeoutRef = useRef<number | null>(null);
  const pollingRef = useRef<number | null>(null);
  const selectedRef = useRef<ChatContact | null>(null);

  useEffect(function () {
    selectedRef.current = selected;
  }, [selected]);

  useEffect(function () {
    if (!showEmojiPicker) return;

    function handleClickOutside(event: MouseEvent) {
      const popup = document.getElementById('emoji-picker-popup');
      if (popup && !popup.contains(event.target as Node)) {
        setShowEmojiPicker(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return function () {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showEmojiPicker]);

  useEffect(function () {
    let alive = true;

    Promise.all([
      usuariosApi.me(),
      mensajesApi.getAll(),
      usuariosApi.getAll(),
      mensajesApi.getOnlineUsers(),
      chatGruposApi.getMisGrupos(),
    ]).then(function (results) {
      if (!alive) return;

      const meData = results[0].data;
      const allMsgs = results[1].data;
      const users = results[2].data;
      const online = results[3].data;
      const groups = results[4].data;

      setMe(meData);
      setAllUsers(users);
      setOnlineUsers(online);
      setContacts(buildContacts(meData, allMsgs, users, groups));
      connectWebSocket(meData);
    }).catch(function (err) {
      console.error('Error loading chat data:', err);
    }).finally(function () {
      if (alive) setLoading(false);
    });

    return function () {
      alive = false;
      if (stompClientRef.current && stompClientRef.current.connected) {
        stompClientRef.current.disconnect(function () {});
      }
      if (pollingRef.current !== null) {
        clearInterval(pollingRef.current);
      }
      if (typingTimeoutRef.current !== null) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  useEffect(function () {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  function startPolling() {
    if (pollingRef.current !== null) {
      clearInterval(pollingRef.current);
    }

    pollingRef.current = window.setInterval(function () {
      const sel = selectedRef.current;
      if (sel) {
        if (sel.isGroup && sel.grupo) {
          mensajesApi.getMensajesGrupo(sel.grupo.id).then(function (res) {
            setMessages(res.data);
          }).catch(function () {});
        } else if (sel.user) {
          mensajesApi.getConversacion(sel.user.id).then(function (res) {
            setMessages(res.data);
          }).catch(function () {});
        }
      }
    }, 3000);
  }

  function connectWebSocket(meData: Usuario) {
    const token = localStorage.getItem('token');
    if (!token) {
      startPolling();
      return;
    }

    const socket = new SockJS('/ws/chat');
    const client = Stomp.over(socket);
    client.debug = function () {};

    client.connect({ Authorization: 'Bearer ' + token }, function () {
      client.subscribe('/user/queue/chat', function (msg: any) {
        const mensaje = JSON.parse(msg.body) as Mensaje;
        handleIncomingMessage(meData, mensaje);
      });

      client.subscribe('/user/queue/typing', function (msg: any) {
        const info = JSON.parse(msg.body) as TypingInfo;
        setTypingInfo(info);
        if (typingTimeoutRef.current !== null) {
          clearTimeout(typingTimeoutRef.current);
        }
        typingTimeoutRef.current = window.setTimeout(function () {
          setTypingInfo(null);
        }, 3000);
      });

      client.subscribe('/user/queue/read', function () {
        const sel = selectedRef.current;
        if (sel && !sel.isGroup && sel.user) {
          mensajesApi.getConversacion(sel.user.id).then(function (res) {
            setMessages(res.data);
          }).catch(function () {});
        }
      });

      client.subscribe('/topic/online', function (msg: any) {
        const data = JSON.parse(msg.body);
        setOnlineUsers(function (prev: number[]) {
          if (data.online) {
            if (prev.indexOf(data.userId) === -1) return prev.concat([data.userId]);
            return prev;
          }

          return prev.filter(function (id: number) {
            return id !== data.userId;
          });
        });
      });

      stompClientRef.current = client;
    }, function (err: any) {
      console.error('WebSocket connection error:', err);
      startPolling();
    });
  }

  function handleIncomingMessage(meData: Usuario, mensaje: Mensaje) {
    const sel = selectedRef.current;

    if (mensaje.chatGrupoId) {
      const gId = 'g_' + mensaje.chatGrupoId;
      if (sel && sel.id === gId) {
        mensajesApi.getMensajesGrupo(mensaje.chatGrupoId).then(function (res) {
          setMessages(res.data);
        }).catch(function () {});
      }

      setContacts(function (prev) {
        const updated = prev.slice();
        const idx = updated.findIndex(function (c) { return c.id === gId; });
        if (idx >= 0) {
          updated[idx] = { ...updated[idx], lastMessage: mensaje };
        }
        return updated.sort(function (a, b) {
          return (a.lastMessage?.fechaEnvio || '') > (b.lastMessage?.fechaEnvio || '') ? -1 : 1;
        });
      });
      return;
    }

    const contactId = mensaje.remitenteId === meData.id ? mensaje.destinatarioId : mensaje.remitenteId;
    if (!contactId) return;

    const cId = 'u_' + contactId;

    if (sel && sel.id === cId) {
      mensajesApi.getConversacion(contactId).then(function (res) {
        setMessages(res.data);
      }).catch(function () {});
    }

    setContacts(function (prev: ChatContact[]) {
      const updated = prev.slice();
      const idx = updated.findIndex(function (c) { return c.id === cId; });
      if (idx >= 0) {
        updated[idx] = Object.assign({}, updated[idx], {
          lastMessage: mensaje,
          unread: (sel && sel.id === cId) ? 0 : updated[idx].unread + (mensaje.destinatarioId === meData.id ? 1 : 0),
        });
      } else {
        updated.unshift({
          id: cId,
          isGroup: false,
          user: { id: contactId as number, username: '', nombre: mensaje.remitenteId === meData.id ? (mensaje.destinatarioNombre || '') : mensaje.remitenteNombre, apellido: '', email: '', telefono: '', role: '', puntuacion: 0, avatar: null, easyReadingMode: false } as Usuario,
          name: mensaje.remitenteId === meData.id ? (mensaje.destinatarioNombre || '') : mensaje.remitenteNombre,
          roleColor: getAvatarColor(''),
          initials: getInitials(mensaje.remitenteNombre, ''),
          lastMessage: mensaje,
          unread: mensaje.destinatarioId === meData.id ? 1 : 0,
        });
      }

      updated.sort(function (a, b) {
        if (!a.lastMessage) return 1;
        if (!b.lastMessage) return -1;
        return a.lastMessage.fechaEnvio > b.lastMessage.fechaEnvio ? -1 : 1;
      });

      return updated;
    });
  }

  function selectContact(contact: ChatContact) {
    setSelected(contact);
    setShowMobileContacts(false);

    if (contact.isGroup && contact.grupo) {
      mensajesApi.getMensajesGrupo(contact.grupo.id).then(function (res) {
        setMessages(res.data);
      }).catch(function () {});
      return;
    }

    const user = contact.user as Usuario;
    if (!user) return;

    mensajesApi.getConversacion(user.id).then(function (res) {
      setMessages(res.data);
      if (contact.unread > 0 && me) {
        mensajesApi.marcarLeidos(user.id).catch(function () {});
        if (stompClientRef.current && stompClientRef.current.connected) {
          stompClientRef.current.send('/app/chat.read', {}, JSON.stringify({
            lectorId: me.id,
            conversacionUserId: user.id,
          }));
        }
        setContacts(function (prev) {
          return prev.map(function (c) {
            if (c.id === contact.id) return Object.assign({}, c, { unread: 0 });
            return c;
          });
        });
      }
    }).catch(function () {});
  }

  function startNewChat(usr: Usuario) {
    const contact: ChatContact = {
      id: 'u_' + usr.id,
      isGroup: false,
      user: usr,
      name: usr.nombre + ' ' + usr.apellido,
      roleColor: getAvatarColor(usr.role),
      initials: getInitials(usr.nombre, usr.apellido),
      lastMessage: null,
      unread: 0,
    };

    setContacts(function (prev) {
      const exists = prev.some(function (c) { return c.id === contact.id; });
      if (exists) return prev;
      return [contact].concat(prev);
    });

    selectContact(contact);
    setSearchText('');
    setSearchResults([]);
  }

  function handleEmojiInsert(emoji: string) {
    if (textareaRef.current) {
      const el = textareaRef.current;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      setInputText(function (prev) {
        return prev.slice(0, start) + emoji + prev.slice(end);
      });
      window.setTimeout(function () {
        el.focus();
        el.selectionStart = el.selectionEnd = start + emoji.length;
      }, 0);
    } else {
      setInputText(function (prev) { return prev + emoji; });
    }

    setShowEmojiPicker(false);
    setEmojiRecents(function (prev) {
      const arr = [emoji].concat(prev.filter(function (item) { return item !== emoji; }));
      return arr.slice(0, 10);
    });
  }

  function handleSendMessage() {
    if (!inputText.trim() || !selected || !me) return;

    const dto: any = { contenido: inputText };
    if (selected.isGroup && selected.grupo) {
      dto.chatGrupoId = selected.grupo.id;
    } else if (selected.user) {
      dto.destinatarioId = selected.user.id;
    }

    if (stompClientRef.current && stompClientRef.current.connected) {
      stompClientRef.current.send('/app/chat.send', {}, JSON.stringify(dto));
    } else {
      mensajesApi.enviar(dto).then(function (res) {
        setMessages(function (prev) { return prev.concat([res.data]); });
      }).catch(function () {});
    }

    setInputText('');
  }

  function handleTyping() {
    if (!selected || !me) return;
    if (stompClientRef.current && stompClientRef.current.connected) {
      const payload: any = {
        remitenteId: me.id,
        remitenteNombre: me.nombre,
      };

      if (selected.isGroup && selected.grupo) {
        payload.chatGrupoId = selected.grupo.id;
      } else if (selected.user) {
        payload.destinatarioId = selected.user.id;
      }

      stompClientRef.current.send('/app/chat.typing', {}, JSON.stringify(payload));
    }
  }

  function handleInputChange(value: string) {
    setInputText(value);
    handleTyping();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  }

  function handleSearchChange(query: string) {
    setSearchText(query);
    if (!query.trim() || !me) {
      setSearchResults([]);
      return;
    }

    const q = query.toLowerCase();
    const results = allUsers.filter(function (u) {
      if (u.id === me!.id) return false;
      const full = (u.nombre + ' ' + u.apellido + ' ' + u.username).toLowerCase();
      return full.indexOf(q) >= 0;
    });

    setSearchResults(results.slice(0, 8));
  }

  function clearSearch() {
    setSearchText('');
    setSearchResults([]);
  }

  function openCreateGroup() {
    setShowCreateGroup(true);
  }

  function closeCreateGroup() {
    setShowCreateGroup(false);
  }

  function handleGroupCreated(newGrupo: ChatGrupo) {
    setShowCreateGroup(false);
    const newContact: ChatContact = {
      id: 'g_' + newGrupo.id,
      isGroup: true,
      grupo: newGrupo,
      name: newGrupo.nombre,
      roleColor: getAvatarColor('GRUPO'),
      initials: getInitials(newGrupo.nombre, ''),
      lastMessage: null,
      unread: 0,
    };

    setContacts(function (prev) {
      return [newContact].concat(prev);
    });
    selectContact(newContact);
  }

  function handleBackToContacts() {
    setShowMobileContacts(true);
    setSelected(null);
  }

  const messageGroups = useMemo(function () {
    return groupMessagesByDate(messages);
  }, [messages]);

  const showTyping = useMemo(function () {
    return Boolean(typingInfo && selected && (
      selected.isGroup
        ? typingInfo.chatGrupoId === selected.grupo?.id
        : typingInfo.remitenteId === selected.user?.id
    ));
  }, [typingInfo, selected]);

  return {
    me,
    contacts,
    selected,
    messages,
    inputText,
    searchText,
    searchResults,
    loading,
    onlineUsers,
    typingInfo,
    allUsers,
    showMobileContacts,
    showCreateGroup,
    showEmojiPicker,
    emojiFavorites,
    emojiRecents,
    textareaRef,
    chatEndRef,
    messageGroups,
    showTyping,
    openCreateGroup,
    closeCreateGroup,
    handleGroupCreated,
    handleBackToContacts,
    handleSearchChange,
    clearSearch,
    selectContact,
    startNewChat,
    handleEmojiInsert,
    toggleEmojiPicker: function () { setShowEmojiPicker(function (value) { return !value; }); },
    handleInputChange,
    handleSendMessage,
    handleTyping,
    handleKeyDown,
    formatTime,
    formatDate,
    getInitials,
    getAvatarColor,
    isOnline: function (userId: number) { return onlineUsers.indexOf(userId) >= 0; },
  };
}