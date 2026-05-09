import { useEffect, useState } from 'react';
import { useAuth } from '../features/auth/context/AuthContext';
import { mensajesApi } from '../api/endpoints';
import type { Mensaje } from '../types';
import { usuariosApi } from '../features/auth/api/endpointsApi';
import type {Usuario} from '../features/auth/types';

export default function MensajesPage() {
  var auth = useAuth();

  var mensajesState = useState<Mensaje[]>([]);
  var mensajes = mensajesState[0];
  var setMensajes = mensajesState[1];

  var usuariosState = useState<Usuario[]>([]);
  var usuarios = usuariosState[0];
  var setUsuarios = usuariosState[1];

  var selectedUserState = useState<Usuario | null>(null);
  var selectedUser = selectedUserState[0];
  var setSelectedUser = selectedUserState[1];

  var conversacionState = useState<Mensaje[]>([]);
  var conversacion = conversacionState[0];
  var setConversacion = conversacionState[1];

  var nuevoMensajeState = useState('');
  var nuevoMensaje = nuevoMensajeState[0];
  var setNuevoMensaje = nuevoMensajeState[1];

  var loadingState = useState(true);
  var loading = loadingState[0];
  var setLoading = loadingState[1];

  var searchState = useState('');
  var search = searchState[0];
  var setSearch = searchState[1];

  var meState = useState<Usuario | null>(null);
  var me = meState[0];
  var setMe = meState[1];

  useEffect(function () {
    Promise.all([
      mensajesApi.getAll(),
      usuariosApi.getAll(),
      usuariosApi.me(),
    ]).then(function (results) {
      setMensajes(results[0].data);
      setUsuarios(results[1].data);
      setMe(results[2].data);
    }).catch(function () { }).finally(function () { setLoading(false); });
  }, []);

  function selectUser(u: Usuario) {
    setSelectedUser(u);
    if (me) {
      mensajesApi.getConversacion(u.id).then(function (res) {
        setConversacion(res.data);
        mensajesApi.marcarLeidos(u.id).catch(function () { });
      }).catch(function () { });
    }
  }

  function enviar() {
    if (!nuevoMensaje.trim() || !selectedUser || !me) return;
    mensajesApi.enviar({
      contenido: nuevoMensaje,
      destinatarioId: selectedUser.id,
    }).then(function (res) {
      setConversacion(conversacion.concat([res.data]));
      setNuevoMensaje('');
    }).catch(function () { });
  }

  // Build contact list from messages
  function getContacts() {
    if (!me) return [];
    var contactMap: Record<number, { user: Usuario; lastMessage: Mensaje; unread: number }> = {};

    mensajes.forEach(function (m) {
      var contactId = m.remitenteId === me!.id ? m.destinatarioId : m.remitenteId;
      var contactName = (m.remitenteId === me!.id ? m.destinatarioNombre : m.remitenteNombre) || '';

      if (contactId === undefined || contactId === null) {
        return;
      }

      if (!contactMap[contactId]) {
        var usr = usuarios.find(function (u) { return u.id === contactId; });
        contactMap[contactId] = {
          user: usr || { id: contactId, username: '', nombre: contactName, apellido: '', email: '', telefono: '', role: '', puntuacion: 0, avatar: null, easyReadingMode: false },
          lastMessage: m,
          unread: 0,
        };
      }
      if (!m.leido && m.destinatarioId === me!.id) {
        contactMap[contactId].unread++;
      }
    });

    return Object.values(contactMap).sort(function (a, b) {
      return a.lastMessage.fechaEnvio > b.lastMessage.fechaEnvio ? -1 : 1;
    });
  }

  var contacts = getContacts();
  var filteredUsuarios = usuarios.filter(function (u) {
    if (!me || u.id === me.id) return false;
    if (!search) return false;
    var full = (u.nombre + ' ' + u.apellido + ' ' + u.username).toLowerCase();
    return full.indexOf(search.toLowerCase()) >= 0;
  });

  function formatTime(dateStr: string) {
    var d = new Date(dateStr);
    var hours = String(d.getHours()).padStart(2, '0');
    var mins = String(d.getMinutes()).padStart(2, '0');
    return hours + ':' + mins;
  }

  function formatDate(dateStr: string) {
    return dateStr.substring(0, 10);
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Mensajes</h2>
        <p className="text-gray-500 dark:text-gray-400">Mensajería interna entre miembros de la Asignatura</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4" style={{ height: 'calc(100vh - 220px)' }}>
        {/* Contacts sidebar */}
        <div className="rounded-xl bg-white dark:bg-navy-950 shadow-sm flex flex-col overflow-hidden border border-gray-200 dark:border-navy-900">
          <div className="p-3 border-b border-gray-200 dark:border-navy-900">
            <input
              type="text"
              placeholder="Buscar usuario..."
              value={search}
              onChange={function (e) { setSearch(e.target.value); }}
              className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-gray-50 dark:bg-navy-900 px-3 py-2 text-sm text-navy-900 dark:text-white placeholder-gray-400 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors"
            />
          </div>

          {/* Search results */}
          {search && filteredUsuarios.length > 0 && (
            <div className="border-b border-gray-200 dark:border-navy-900 max-h-32 overflow-y-auto">
              {filteredUsuarios.slice(0, 5).map(function (u) {
                return (
                  <div
                    key={'search-' + u.id}
                    onClick={function () { selectUser(u); setSearch(''); }}
                    className="px-4 py-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-navy-900 text-sm"
                  >
                    <span className="font-medium text-navy-900 dark:text-white">{u.nombre} {u.apellido}</span>
                    <span className="text-gray-500 dark:text-gray-400 ml-2">@{u.username}</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Contact list */}
          <div className="flex-1 overflow-y-auto">
            {contacts.length === 0 && (
              <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-8 px-4">
                Busca un usuario para iniciar una conversación
              </p>
            )}
            {contacts.map(function (c) {
              var isActive = selectedUser && selectedUser.id === c.user.id;
              return (
                <div
                  key={c.user.id}
                  onClick={function () { selectUser(c.user); }}
                  className={'px-4 py-3 cursor-pointer border-b border-gray-100 dark:border-navy-900 transition ' +
                    (isActive ? 'bg-sky-50 dark:bg-sky-900/20' : 'hover:bg-gray-50 dark:hover:bg-navy-900/50')}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm text-navy-900 dark:text-white">
                      {c.user.nombre} {c.user.apellido}
                    </span>
                    {c.unread > 0 && (
                      <span className="bg-sky-500 text-white text-[10px] font-bold rounded-full px-2 py-0.5">{c.unread}</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                    {c.lastMessage.contenido}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                    {formatDate(c.lastMessage.fechaEnvio)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Conversation */}
        <div className="lg:col-span-2 rounded-xl bg-white dark:bg-navy-950 shadow-sm flex flex-col overflow-hidden border border-gray-200 dark:border-navy-900 transition-colors">
          {!selectedUser ? (
            <div className="flex-1 flex items-center justify-center bg-gray-50/50 dark:bg-navy-900/20">
              <div className="text-center">
                <div className="text-4xl mb-3 opacity-50">💬</div>
                <p className="text-gray-500 dark:text-gray-400 font-medium">Selecciona una conversación o busca un usuario</p>
              </div>
            </div>
          ) : (
            <>
              {/* Chat header */}
              <div className="px-4 py-3 border-b border-gray-200 dark:border-navy-900 flex items-center gap-3 bg-gray-50/50 dark:bg-navy-900/50">
                <div className="w-10 h-10 rounded-full bg-navy-900 dark:bg-sky-500 flex items-center justify-center text-white text-sm font-bold shadow-inner">
                  {selectedUser.nombre ? selectedUser.nombre.charAt(0) : '?'}
                </div>
                <div>
                  <h4 className="font-bold text-navy-900 dark:text-white text-sm">
                    {selectedUser.nombre} {selectedUser.apellido}
                  </h4>
                  <p className="text-[10px] text-gray-500 dark:text-sky-400 uppercase tracking-widest font-bold">@{selectedUser.username}</p>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/30 dark:bg-navy-900/10">
                {conversacion.length === 0 && (
                  <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-12">
                    No hay mensajes aún. ¡Envía el primero!
                  </p>
                )}
                {conversacion.map(function (m) {
                  var isMine = me && m.remitenteId === me.id;
                  return (
                    <div key={m.id} className={'flex ' + (isMine ? 'justify-end' : 'justify-start')}>
                      <div className={'max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm shadow-sm ' +
                        (isMine
                          ? 'bg-sky-500 text-white rounded-br-sm'
                          : 'bg-white dark:bg-navy-900 text-navy-900 dark:text-white rounded-bl-sm border border-gray-100 dark:border-navy-800')
                      }>
                        <p className="leading-relaxed">{m.contenido}</p>
                        <p className={'text-[10px] mt-1 font-medium ' + (isMine ? 'text-sky-100' : 'text-gray-400 dark:text-gray-500')}>
                          {formatTime(m.fechaEnvio)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Input */}
              <div className="p-4 border-t border-gray-200 dark:border-navy-900 flex gap-2 bg-white dark:bg-navy-950">
                <input
                  type="text"
                  placeholder="Escribe un mensaje..."
                  value={nuevoMensaje}
                  onChange={function (e) { setNuevoMensaje(e.target.value); }}
                  onKeyDown={function (e) { if (e.key === 'Enter') enviar(); }}
                  className="flex-1 rounded-lg border border-gray-300 dark:border-navy-800 bg-gray-50 dark:bg-navy-900 px-4 py-2 text-sm text-navy-900 dark:text-white placeholder-gray-400 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors"
                />
                <button
                  onClick={enviar}
                  disabled={!nuevoMensaje.trim()}
                  className="rounded-lg bg-sky-500 px-5 py-2 text-sm font-bold text-white hover:bg-sky-600 disabled:opacity-50 transition shadow-sm"
                >
                  Enviar
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
