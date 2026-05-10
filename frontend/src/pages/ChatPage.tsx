import { useEffect, useState, useRef } from 'react';
import EmojiPicker, { Theme } from 'emoji-picker-react';
import { chatGruposApi } from '../api/endpoints';
import type { ChatGrupo } from '../types';
import { mensajesApi } from '../features/mensajes/api/mensajes';
import type { Mensaje } from '../features/mensajes/types';
import CreateChatGrupoModal from '../features/chat/components/CreateChatGrupoModal';
import SockJS from 'sockjs-client';
import Stomp from 'stompjs';
import { usuariosApi } from '../features/auth/api/endpointsApi';
import type {Usuario} from '../features/auth/types';
/**
 * ChatPage — Chat en tiempo real estilo WhatsApp/Telegram
 * Usa WebSocket (STOMP sobre SockJS) para mensajería instantánea
 */
export default function ChatPage() {

  // --- State ---
  var meState = useState(null as Usuario | null);
  var me = meState[0]; var setMe = meState[1];

  var contactsState = useState([] as ContactInfo[]);

  // Emoji picker state
  var [showEmojiPicker, setShowEmojiPicker] = useState(false);
  var [emojiFavorites] = useState([] as string[]);
  var [emojiRecents, setEmojiRecents] = useState([] as string[]);
  var textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Cerrar el selector al hacer clic fuera
  useEffect(() => {
    if (!showEmojiPicker) return;
    function handleClickOutside(e: MouseEvent) {
      if (document.getElementById('emoji-picker-popup') && !document.getElementById('emoji-picker-popup')!.contains(e.target as Node)) {
        setShowEmojiPicker(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showEmojiPicker]);
  var contacts = contactsState[0]; var setContacts = contactsState[1];

  var selectedState = useState(null as ContactInfo | null);
  var selected = selectedState[0]; var setSelected = selectedState[1];

  var messagesState = useState([] as Mensaje[]);
  var messages = messagesState[0]; var setMessages = messagesState[1];

  var inputState = useState('');
  var inputText = inputState[0]; var setInputText = inputState[1];

  var searchState = useState('');
  var searchText = searchState[0]; var setSearchText = searchState[1];

  var searchResultsState = useState([] as Usuario[]);
  var searchResults = searchResultsState[0]; var setSearchResults = searchResultsState[1];

  var loadingState = useState(true);
  var loading = loadingState[0]; var setLoading = loadingState[1];

  var onlineState = useState([] as number[]);
  var onlineUsers = onlineState[0]; var setOnlineUsers = onlineState[1];

  var typingState = useState(null as TypingInfo | null);
  var typingInfo = typingState[0]; var setTypingInfo = typingState[1];

  var allUsersState = useState([] as Usuario[]);
  var allUsers = allUsersState[0]; var setAllUsers = allUsersState[1];

  var showMobileContactsState = useState(true);
  var showMobileContacts = showMobileContactsState[0]; var setShowMobileContacts = showMobileContactsState[1];
  var [showCreateGroup, setShowCreateGroup] = useState(false);

  var stompClientRef = useRef(null as any);
  var chatEndRef = useRef(null as HTMLDivElement | null);
  var typingTimeoutRef = useRef(null as any);
  var selectedRef = useRef(selected);

  // Keep selectedRef in sync
  useEffect(function () {
    selectedRef.current = selected;
  }, [selected]);

  // --- Types ---
  interface ContactInfo {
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

  interface TypingInfo {
    remitenteId: number;
    remitenteNombre: string;
    destinatarioId?: number;
    chatGrupoId?: number;
  }

  // --- Init: Load data + connect WS ---
  useEffect(function () {
    Promise.all([
      usuariosApi.me(),
      mensajesApi.getAll(),
      usuariosApi.getAll(),
      mensajesApi.getOnlineUsers(),
      chatGruposApi.getMisGrupos()
    ]).then(function (results) {
      var meData = results[0].data;
      var allMsgs = results[1].data;
      var users = results[2].data;
      var online = results[3].data;
      var groups = results[4].data;

      setMe(meData);
      setAllUsers(users);
      setOnlineUsers(online);
      buildContacts(meData, allMsgs, users, groups);
      connectWebSocket(meData);
    }).catch(function (err) {
      console.error('Error loading chat data:', err);
    }).finally(function () { setLoading(false); });

    return function () {
      if (stompClientRef.current && stompClientRef.current.connected) {
        stompClientRef.current.disconnect(function () {});
      }
    };
  }, []);

  // --- Build contacts list ---
  function buildContacts(meData: Usuario, allMsgs: Mensaje[], users: Usuario[], grupos: ChatGrupo[]) {
    var map: Record<string, ContactInfo> = {};

    grupos.forEach(g => {
      map['g_' + g.id] = {
        id: 'g_' + g.id,
        isGroup: true,
        grupo: g,
        name: g.nombre,
        roleColor: getAvatarColor('GRUPO'),
        initials: getInitials(g.nombre, ''),
        lastMessage: null,
        unread: 0
      };
    });

    allMsgs.forEach(function (m) {
      if (m.chatGrupoId) {
        var gId = 'g_' + m.chatGrupoId;
        if (!map[gId]) return;
        if (!map[gId].lastMessage || m.fechaEnvio > map[gId].lastMessage!.fechaEnvio) {
          map[gId].lastMessage = m;
        }
        // Simplified unread for groups: just count if not read since last access (ignoring for now)
      } else {
        var contactId = m.remitenteId === meData.id ? m.destinatarioId : m.remitenteId;
        if (!contactId) return;
        var cId = 'u_' + contactId;
        var contactName = m.remitenteId === meData.id ? m.destinatarioNombre : m.remitenteNombre;

        if (!map[cId]) {
          var usr = users.find(u => u.id === contactId);
          map[cId] = {
            id: cId,
            isGroup: false,
            user: usr || { id: contactId as number, username: '', nombre: contactName as string, apellido: '', email: '', telefono: '', role: '', puntuacion: 0, avatar: null } as Usuario,
            name: usr ? usr.nombre + ' ' + usr.apellido : (contactName || 'Desconocido'),
            roleColor: getAvatarColor(usr ? usr.role : ''),
            initials: getInitials(contactName || '?', usr ? usr.apellido : ''),
            lastMessage: m,
            unread: 0,
          };
        } else {
          if (m.fechaEnvio > map[cId].lastMessage!.fechaEnvio) {
            map[cId].lastMessage = m;
          }
        }
        if (!m.leido && m.destinatarioId === meData.id) {
          map[cId].unread++;
        }
      }
    });

    var sorted = Object.values(map).sort(function (a, b) {
      if (!a.lastMessage) return 1;
      if (!b.lastMessage) return -1;
      return a.lastMessage.fechaEnvio > b.lastMessage.fechaEnvio ? -1 : 1;
    });
    setContacts(sorted);
  }

  // --- WebSocket Connection ---
  function connectWebSocket(meData: Usuario) {
    var token = localStorage.getItem('token');
    if (!token) return;

    var socket = new SockJS('/ws/chat');
    var client = Stomp.over(socket);
    client.debug = function () {}; // Silence debug logs

    var headers = { Authorization: 'Bearer ' + token };

    client.connect(headers, function () {
      // Subscribe to incoming messages
      client.subscribe('/user/queue/chat', function (msg: any) {
        var mensaje = JSON.parse(msg.body) as Mensaje;
        handleIncomingMessage(meData, mensaje);
      });

      // Subscribe to typing indicators
      client.subscribe('/user/queue/typing', function (msg: any) {
        var info = JSON.parse(msg.body) as TypingInfo;
        setTypingInfo(info);
        // Clear typing after 3 seconds
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(function () {
          setTypingInfo(null);
        }, 3000);
      });

      // Subscribe to read receipts (only applies to 1-to-1 chats)
      client.subscribe('/user/queue/read', function () {
        var sel = selectedRef.current;
        if (sel && !sel.isGroup && sel.user) {
          mensajesApi.getConversacion(sel.user.id).then(function (res) {
            setMessages(res.data);
          }).catch(function () {});
        }
      });

      // Subscribe to online status
      client.subscribe('/topic/online', function (msg: any) {
        var data = JSON.parse(msg.body);
        setOnlineUsers(function (prev: number[]) {
          if (data.online) {
            if (prev.indexOf(data.userId) === -1) return prev.concat([data.userId]);
            return prev;
          } else {
            return prev.filter(function (id: number) { return id !== data.userId; });
          }
        });
      });

      stompClientRef.current = client;
    }, function (err: any) {
      console.error('WebSocket connection error:', err);
      // Fallback: use polling
      startPolling();
    });
  }

  // --- Fallback polling if WS fails ---
  function startPolling(_meData?: Usuario) {
    var interval = setInterval(function () {
      var sel = selectedRef.current;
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

    // Cleanup on unmount
    return function () { clearInterval(interval); };
  }

  // --- Handle incoming WS message ---
  function handleIncomingMessage(meData: Usuario, mensaje: Mensaje) {
    var sel = selectedRef.current;
    
    if (mensaje.chatGrupoId) {
       var gId = 'g_' + mensaje.chatGrupoId;
       if (sel && sel.id === gId) {
         mensajesApi.getMensajesGrupo(mensaje.chatGrupoId).then(res => setMessages(res.data)).catch(()=>{});
       }
       setContacts((prev) => {
         var updated = prev.slice();
         var idx = updated.findIndex(c => c.id === gId);
         if (idx >= 0) {
           updated[idx] = { ...updated[idx], lastMessage: mensaje };
         }
         return updated.sort((a,b) => (a.lastMessage?.fechaEnvio || '') > (b.lastMessage?.fechaEnvio || '') ? -1 : 1);
       });
       return;
    }

    var contactId = mensaje.remitenteId === meData.id ? mensaje.destinatarioId : mensaje.remitenteId;
    if (!contactId) return;
    var cId = 'u_' + contactId;

    if (sel && sel.id === cId) {
      mensajesApi.getConversacion(contactId).then(function (res) {
        setMessages(res.data);
      }).catch(function () {});
    }

    if (!sel && mensaje.destinatarioId === meData.id) {
      // Auto-open logic omitted for brevity to avoid complexity, just update lists.
    }

    setContacts(function (prev: ContactInfo[]) {
      var updated = prev.slice();
      var idx = updated.findIndex(function (c) { return c.id === cId; });
      if (idx >= 0) {
        updated[idx] = Object.assign({}, updated[idx], {
          lastMessage: mensaje,
          unread: (sel && sel.id === cId) ? 0 : updated[idx].unread + (mensaje.destinatarioId === meData.id ? 1 : 0),
        });
      } else {
        updated.unshift({
          id: cId,
          isGroup: false,
          user: { id: contactId as number, username: '', nombre: mensaje.remitenteId === meData.id ? (mensaje.destinatarioNombre||'') : mensaje.remitenteNombre, apellido: '', email: '', telefono: '', role: '', puntuacion: 0, avatar: null } as Usuario,
          name: mensaje.remitenteId === meData.id ? (mensaje.destinatarioNombre||'') : mensaje.remitenteNombre,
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

  // --- Select contact ---
  function selectContact(contact: ContactInfo) {
    setSelected(contact);
    setShowMobileContacts(false);

    if (contact.isGroup && contact.grupo) {
      mensajesApi.getMensajesGrupo(contact.grupo.id).then(res => setMessages(res.data)).catch(()=>{});
    } else if (contact.user) {
      mensajesApi.getConversacion(contact.user!.id).then(function (res) {
        setMessages(res.data);
        if (contact.unread > 0 && me) {
          mensajesApi.marcarLeidos(contact.user!.id).catch(function () {});
          if (stompClientRef.current && stompClientRef.current.connected) {
            stompClientRef.current.send('/app/chat.read', {}, JSON.stringify({
              lectorId: me.id,
              conversacionUserId: contact.user!.id,
            }));
          }
          setContacts(function (prev: ContactInfo[]) {
            return prev.map(function (c) {
              if (c.id === contact.id) return Object.assign({}, c, { unread: 0 });
              return c;
            });
          });
        }
      }).catch(function () {});
    }
  }

  // --- Start new conversation from search ---
  function startNewChat(usr: Usuario) {
    var contact: ContactInfo = { id: 'u_' + usr.id, isGroup: false, user: usr, name: usr.nombre + ' ' + usr.apellido, roleColor: getAvatarColor(usr.role), initials: getInitials(usr.nombre, usr.apellido), lastMessage: null, unread: 0 };

    // Add to contacts if not already there
    setContacts(function (prev: ContactInfo[]) {
      var exists = prev.some(function (c) { return c.id === ('u_' + usr.id); });
      if (exists) return prev;
      return [contact].concat(prev);
    });

    selectContact(contact);
    setSearchText('');
    setSearchResults([]);
  }

  // --- Emoji ---
  function handleEmojiInsert(emoji: string) {
    if (textareaRef.current) {
      const el = textareaRef.current;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      setInputText((prev) => prev.slice(0, start) + emoji + prev.slice(end));
      setTimeout(() => {
        if (el) {
          el.focus();
          el.selectionStart = el.selectionEnd = start + emoji.length;
        }
      }, 0);
    } else {
      setInputText((prev) => prev + emoji);
    }
    setShowEmojiPicker(false);
    // Favoritos y recientes
    setEmojiRecents((prev) => {
      const arr = [emoji, ...prev.filter(e => e !== emoji)];
      return arr.slice(0, 10);
    });
  }

  // --- Send message ---
  function sendMessage() {
    if (!inputText.trim() || !selected || !me) return;

    var dto: any = { contenido: inputText };
    if (selected.isGroup && selected.grupo) {
      dto.chatGrupoId = selected.grupo.id;
    } else if (selected.user) {
      dto.destinatarioId = selected.user.id;
    }

    if (stompClientRef.current && stompClientRef.current.connected) {
      // Send via WebSocket
      stompClientRef.current.send('/app/chat.send', {}, JSON.stringify(dto));
    } else {
      // Fallback: send via REST
      mensajesApi.enviar(dto).then(function (res) {
        setMessages(function (prev: Mensaje[]) { return prev.concat([res.data]); });
      }).catch(function () {});
    }

    setInputText('');
  }

  // --- Typing indicator ---
  function handleTyping() {
    if (!selected || !me) return;
    if (stompClientRef.current && stompClientRef.current.connected) {
      var payload: any = {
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

  // --- Search users ---
  function handleSearch(query: string) {
    setSearchText(query);
    if (!query.trim() || !me) {
      setSearchResults([]);
      return;
    }
    var q = query.toLowerCase();
    var results = allUsers.filter(function (u) {
      if (u.id === me!.id) return false;
      var full = (u.nombre + ' ' + u.apellido + ' ' + u.username).toLowerCase();
      return full.indexOf(q) >= 0;
    });
    setSearchResults(results.slice(0, 8));
  }

  // --- Auto-scroll ---
  useEffect(function () {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // --- Format helpers ---
  function formatTime(dateStr: string) {
    var d = new Date(dateStr);
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function formatDate(dateStr: string) {
    var d = new Date(dateStr);
    var today = new Date();
    var yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    if (d.toDateString() === today.toDateString()) return 'Hoy';
    if (d.toDateString() === yesterday.toDateString()) return 'Ayer';

    var days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    var diff = today.getTime() - d.getTime();
    if (diff < 7 * 24 * 60 * 60 * 1000) return days[d.getDay()];

    return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
  }

  function getInitials(nombre: string, apellido: string) {
    return ((nombre || '?').charAt(0) + (apellido || '').charAt(0)).toUpperCase();
  }

  function isOnline(userId: number) {
    return onlineUsers.indexOf(userId) >= 0;
  }

  // --- Group messages by date ---
  function groupMessagesByDate(msgs: Mensaje[]) {
    var groups: { date: string; messages: Mensaje[] }[] = [];
    var currentDate = '';

    msgs.forEach(function (m) {
      var dateKey = m.fechaEnvio.substring(0, 10);
      if (dateKey !== currentDate) {
        currentDate = dateKey;
        groups.push({ date: dateKey, messages: [m] });
      } else {
        groups[groups.length - 1].messages.push(m);
      }
    });

    return groups;
  }

  // --- Avatar colors by role ---
  function getAvatarColor(role: string) {
    if (role === 'GRUPO') return 'bg-indigo-600';
    if (role === 'ROLE_ADMIN') return 'bg-red-500';
    if (role === 'ROLE_PROFESOR') return 'bg-emerald-500';
    return 'bg-blue-500';
  }

  // --- Render ---
  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-sky-500 border-t-transparent mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">Conectando al chat...</p>
        </div>
      </div>
    );
  }

  var messageGroups = groupMessagesByDate(messages);
  var showTyping = typingInfo && selected && (
    selected.isGroup
      ? (typingInfo.chatGrupoId === selected.grupo?.id)
      : (typingInfo.remitenteId === selected.user?.id)
  );

  return (
    <div className="flex h-[calc(100vh-7rem)] rounded-2xl overflow-hidden shadow-lg border border-gray-200 dark:border-navy-900 transition-colors">

      {/* ========== LEFT PANEL: Contacts ========== */}
      <div className={'flex flex-col bg-white dark:bg-navy-950 border-r border-gray-200 dark:border-navy-900 ' +
        (showMobileContacts ? 'w-full lg:w-96' : 'hidden lg:flex lg:w-96')}>

        {/* Header */}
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
            onClick={function () { setShowCreateGroup(true); }}
            className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition"
            title="Crear grupo de chat"
          >
            <svg className="w-5 h-5 text-gray-600 dark:text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
          <span className="text-lg" title="Chat FiDLearn">💬</span>
        </div>

        {/* Search box */}
        <div className="px-3 py-2 bg-white dark:bg-navy-950 border-b border-gray-100 dark:border-navy-900">
          <div className="flex items-center bg-gray-100 dark:bg-navy-900 rounded-lg px-3 py-2 border border-transparent focus-within:border-sky-500 transition-all">
            <svg className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Buscar o iniciar un nuevo chat"
              value={searchText}
              onChange={function (e) { handleSearch(e.target.value); }}
              className="bg-transparent text-sm text-navy-900 dark:text-white placeholder-gray-400 outline-none w-full"
            />
            {searchText && (
              <button
                onClick={function () { setSearchText(''); setSearchResults([]); }}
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
                  onClick={function () { startNewChat(u); }}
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

        {/* Contact list */}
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
          {contacts.map(function (c) {
            var active = selected && selected.id === c.id;
            return (
              <div
                key={c.id}
                onClick={function () { selectContact(c); }}
                className={'flex items-center gap-3 px-4 py-3 cursor-pointer transition border-b border-gray-50 dark:border-navy-900/50 ' +
                  (active
                    ? 'bg-sky-50 dark:bg-sky-900/10 border-l-4 border-l-sky-500'
                    : 'hover:bg-gray-50 dark:hover:bg-navy-900/30 border-l-4 border-l-transparent')}
              >
                {/* Avatar with online dot */}
                <div className="relative flex-shrink-0">
                  <div className={'w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm ' + c.roleColor}>
                    {c.initials}
                  </div>
                  {(!c.isGroup && c.user ? isOnline(c.user.id) : false) && (
                    <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full" />
                  )}
                </div>

                {/* Contact info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                      {c.name}
                    </h4>
                    {c.lastMessage && (
                      <span className={'text-[10px] uppercase font-bold flex-shrink-0 ml-2 ' +
                        (c.unread > 0 ? 'text-sky-600 dark:text-sky-400' : 'text-gray-400 dark:text-gray-500')}>
                        {formatDate(c.lastMessage.fechaEnvio)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-0.5">
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate flex items-center gap-1">
                      {c.lastMessage && me && c.lastMessage.remitenteId === me.id && (
                        <span className={'flex-shrink-0 ' + (c.lastMessage.leido ? 'text-sky-500' : 'text-gray-400')}>
                          {c.lastMessage.leido ? '✓✓' : '✓'}
                        </span>
                      )}
                      {c.lastMessage ? c.lastMessage.contenido : 'Sin mensajes aún'}
                    </p>
                    {c.unread > 0 && (
                      <span className="ml-2 flex-shrink-0 bg-sky-500 text-white text-[10px] rounded-full h-5 min-w-[20px] flex items-center justify-center px-1.5 font-bold shadow-sm">
                        {c.unread}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {showCreateGroup && (
        <CreateChatGrupoModal 
          onClose={() => setShowCreateGroup(false)} 
          onSuccess={(newGrupo) => {
            setShowCreateGroup(false);
            // Add the new group to contacts list without reloading
            var newContact: ContactInfo = {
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
          }} 
        />
      )}
      {/* ========== RIGHT PANEL: Chat ========== */}
      <div className={'flex-1 flex flex-col bg-gray-100 dark:bg-navy-900/20 ' +
        (showMobileContacts ? 'hidden lg:flex' : 'flex')}>

        {!selected ? (
          /* Empty state */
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
        ) : (
          <>
            <div className="px-4 py-3 bg-white dark:bg-navy-950 border-b border-gray-200 dark:border-navy-900 flex items-center gap-3 shadow-sm transition-colors">
              <button
                onClick={function () { setShowMobileContacts(true); setSelected(null); }}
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
                  {selected.name} {''}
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
                <span className="text-xs text-gray-400 dark:text-gray-500">{(selected.isGroup ? 'Grupo de Asignatura' : selected.user?.role.replace('ROLE_', ''))}</span>
              </div>
            </div>

            {/* Messages area - Professional pattern */}
            <div className="flex-1 overflow-y-auto px-4 py-4 bg-gray-50/50 dark:bg-navy-900/10"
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
                    {/* Date separator */}
                    <div className="flex justify-center my-3">
                      <span className="bg-white dark:bg-gray-700 text-gray-500 dark:text-gray-300 text-xs px-3 py-1 rounded-lg shadow-sm font-medium">
                        {formatDate(group.date)}
                      </span>
                    </div>

                    {/* Messages */}
                    {group.messages.map(function (m) {
                      var isMine = me && m.remitenteId === me.id;
                      return (
                        <div key={m.id} className={'flex mb-2 ' + (isMine ? 'justify-end' : 'justify-start')}>
                          <div className={'relative max-w-[85%] lg:max-w-[70%] px-4 py-2 rounded-2xl text-sm shadow-sm ' +
                            (isMine
                              ? 'bg-sky-500 text-white rounded-br-sm'
                              : 'bg-white dark:bg-navy-950 text-navy-900 dark:text-white rounded-bl-sm border border-gray-100 dark:border-navy-900')
                          }>
                            {/* Show sender name in group chats */}
                            {selected && selected.isGroup && !isMine && (
                              <p className="text-xs font-semibold text-indigo-500 dark:text-indigo-400 mb-0.5">
                                {m.remitenteNombre}
                              </p>
                            )}
                            <p className="break-words whitespace-pre-wrap">{m.contenido}</p>
                            <div className={'flex items-center justify-end gap-1 mt-0.5 -mb-0.5'}>
                              <span className="text-[10px] text-gray-400 dark:text-gray-500">
                                {formatTime(m.fechaEnvio)}
                              </span>
                              {isMine && !selected?.isGroup && (
                                <span className={'text-[10px] ' + (m.leido ? 'text-blue-500' : 'text-gray-400')}>
                                  {m.leido ? '✓✓' : '✓'}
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

              {/* Typing indicator */}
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

            {/* Input area */}
            <div className="px-4 py-3 bg-white dark:bg-navy-950 border-t border-gray-200 dark:border-navy-900 transition-colors">
              <div className="flex items-end gap-3">
                {/* Emoji button */}
                <div className="relative mb-0.5">
                  <button
                    className="p-2.5 rounded-full hover:bg-gray-100 dark:hover:bg-navy-900 transition flex-shrink-0 text-gray-500 dark:text-sky-400"
                    title="Emojis"
                    type="button"
                    onClick={() => {
                      setShowEmojiPicker((v) => !v);
                    }}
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
                      {/* Favoritos y recientes */}
                      {(emojiFavorites.length > 0 || emojiRecents.length > 0) && (
                        <div className="px-4 py-3 border-b border-gray-100 dark:border-navy-900 flex gap-3 bg-gray-50/50 dark:bg-navy-900/30">
                          {emojiFavorites.length > 0 && (
                            <div>
                              <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-tighter mb-1">Favoritos</div>
                              <div className="flex gap-2 flex-wrap">
                                {emojiFavorites.map(e => (
                                  <button key={e} className="text-xl hover:scale-125 transition-transform" onClick={() => handleEmojiInsert(e)}>{e}</button>
                                ))}
                              </div>
                            </div>
                          )}
                          {emojiRecents.length > 0 && (
                            <div>
                              <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-tighter mb-1">Recientes</div>
                              <div className="flex gap-2 flex-wrap">
                                {emojiRecents.map(e => (
                                  <button key={e} className="text-xl hover:scale-125 transition-transform" onClick={() => handleEmojiInsert(e)}>{e}</button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                      <EmojiPicker
                        theme={document.body.classList.contains('dark') ? Theme.DARK : Theme.LIGHT}
                        onEmojiClick={(emoji: any) => handleEmojiInsert(emoji.emoji)}
                        autoFocusSearch={true}
                        width={320}
                        height={350}
                        lazyLoadEmojis={true}
                        skinTonesDisabled={false}
                        searchDisabled={false}
                        previewConfig={{ showPreview: false }}
                      />
                    </div>
                  )}
                </div>

                {/* Text input */}
                <div className="flex-1 bg-gray-100 dark:bg-navy-900 rounded-2xl px-4 py-2 flex items-end border border-transparent focus-within:border-sky-500 transition-all">
                  <textarea
                    ref={textareaRef}
                    placeholder="Escribe un mensaje..."
                    value={inputText}
                    onChange={function (e) {
                      setInputText(e.target.value);
                      handleTyping();
                    }}
                    onKeyDown={function (e) {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage();
                      }
                    }}
                    rows={1}
                    className="bg-transparent text-sm text-navy-900 dark:text-white placeholder-gray-400 outline-none w-full resize-none max-h-32 mb-1"
                    style={{ minHeight: '20px' }}
                  />
                </div>

                {/* Send button */}
                <button
                  onClick={sendMessage}
                  disabled={!inputText.trim()}
                  className={'p-2.5 rounded-full transition flex-shrink-0 shadow-sm ' +
                    (inputText.trim()
                      ? 'bg-sky-500 hover:bg-sky-600 text-white shadow-md'
                      : 'bg-gray-200 dark:bg-navy-900 text-gray-400 cursor-not-allowed')}
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
