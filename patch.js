const fs = require('fs');
let content = fs.readFileSync('frontend/src/pages/ChatPage.tsx', 'utf8');

// 1. Add imports
content = content.replace(
  `import { mensajesApi, usuariosApi } from '../api/endpoints';\nimport type { Mensaje, Usuario } from '../types';`,
  `import { mensajesApi, usuariosApi, chatGruposApi } from '../api/endpoints';\nimport type { Mensaje, Usuario, ChatGrupo } from '../types';\nimport CreateChatGrupoModal from '../components/CreateChatGrupoModal';`
);

// 2. Add showCreateGroup state
content = content.replace(
  `  var showMobileContactsState = useState(true);\n  var showMobileContacts = showMobileContactsState[0]; var setShowMobileContacts = showMobileContactsState[1];`,
  `  var showMobileContactsState = useState(true);\n  var showMobileContacts = showMobileContactsState[0]; var setShowMobileContacts = showMobileContactsState[1];\n  var [showCreateGroup, setShowCreateGroup] = useState(false);`
);

// 3. Update ContactInfo type
content = content.replace(
  `  interface ContactInfo {\n    user: Usuario;\n    lastMessage: Mensaje | null;\n    unread: number;\n  }`,
  `  interface ContactInfo {\n    id: string;\n    isGroup: boolean;\n    user?: Usuario;\n    grupo?: ChatGrupo;\n    name: string;\n    roleColor: string;\n    initials: string;\n    lastMessage: Mensaje | null;\n    unread: number;\n  }`
);

// 4. Update getAvatarColor inside component
content = content.replace(
  `  function getAvatarColor(role: string) {\n    if (role === 'ROLE_ADMIN') return 'bg-red-500';\n    if (role === 'ROLE_PROFESOR') return 'bg-emerald-500';\n    return 'bg-blue-500';\n  }`,
  `  function getAvatarColor(role: string) {\n    if (role === 'GRUPO') return 'bg-indigo-600';\n    if (role === 'ROLE_ADMIN') return 'bg-red-500';\n    if (role === 'ROLE_PROFESOR') return 'bg-emerald-500';\n    return 'bg-blue-500';\n  }`
);

// 5. Build contacts
content = content.replace(
  /function buildContacts\(meData: Usuario, allMsgs: Mensaje\[\], users: Usuario\[\]\) \{[\s\S]*?setContacts\(sorted\);\n  \}/,
  `function buildContacts(meData: Usuario, allMsgs: Mensaje[], users: Usuario[], grupos: ChatGrupo[]) {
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
            user: usr || { id: contactId, username: '', nombre: contactName, apellido: '', email: '', telefono: '', role: '', puntuacion: 0, avatar: null },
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
  }`
);

// 6. Init Promises
content = content.replace(
  `    Promise.all([\n      usuariosApi.me(),\n      mensajesApi.getAll(),\n      usuariosApi.getAll(),\n      mensajesApi.getOnlineUsers(),\n    ]).then(function (results) {\n      var meData = results[0].data;\n      var allMsgs = results[1].data;\n      var users = results[2].data;\n      var online = results[3].data;`,
  `    Promise.all([\n      usuariosApi.me(),\n      mensajesApi.getAll(),\n      usuariosApi.getAll(),\n      mensajesApi.getOnlineUsers(),\n      chatGruposApi.getMisGrupos()\n    ]).then(function (results) {\n      var meData = results[0].data;\n      var allMsgs = results[1].data;\n      var users = results[2].data;\n      var online = results[3].data;\n      var groups = results[4].data;`
);

content = content.replace(
  `buildContacts(meData, allMsgs, users);`,
  `buildContacts(meData, allMsgs, users, groups);`
);

// 7. Select Contact
content = content.replace(
  /function selectContact\(contact: ContactInfo\) \{[\s\S]*?\}\)\.catch\(function \(\) \{\}\);\n  \}/,
  `function selectContact(contact: ContactInfo) {
    setSelected(contact);
    setShowMobileContacts(false);

    if (contact.isGroup && contact.grupo) {
      mensajesApi.getMensajesGrupo(contact.grupo.id).then(res => setMessages(res.data)).catch(()=>{});
    } else if (contact.user) {
      mensajesApi.getConversacion(contact.user.id).then(function (res) {
        setMessages(res.data);
        if (contact.unread > 0 && me) {
          mensajesApi.marcarLeidos(contact.user.id).catch(function () {});
          if (stompClientRef.current && stompClientRef.current.connected) {
            stompClientRef.current.send('/app/chat.read', {}, JSON.stringify({
              lectorId: me.id,
              conversacionUserId: contact.user.id,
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
  }`
);

// 8. Handle Incoming message
content = content.replace(
  /function handleIncomingMessage\(meData: Usuario, mensaje: Mensaje\) \{[\s\S]*?return updated;\n    \}\);\n  \}/,
  `function handleIncomingMessage(meData: Usuario, mensaje: Mensaje) {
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
          user: { id: contactId, username: '', nombre: mensaje.remitenteId === meData.id ? (mensaje.destinatarioNombre||'') : mensaje.remitenteNombre, apellido: '', email: '', telefono: '', role: '', puntuacion: 0, avatar: null },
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
  }`
);

// 9. Send Message
content = content.replace(
  /var dto = \{\n      contenido: inputText,\n      destinatarioId: selected.user.id,\n    \};/,
  `var dto: any = { contenido: inputText };
    if (selected.isGroup && selected.grupo) dto.chatGrupoId = selected.grupo.id;
    else if (selected.user) dto.destinatarioId = selected.user.id;`
);

// 10. Start new conversation
content = content.replace(
  /var contact: ContactInfo = \{ user: usr, lastMessage: null, unread: 0 \};/,
  `var contact: ContactInfo = { id: 'u_' + usr.id, isGroup: false, user: usr, name: usr.nombre + ' ' + usr.apellido, roleColor: getAvatarColor(usr.role), initials: getInitials(usr.nombre, usr.apellido), lastMessage: null, unread: 0 };`
);

content = content.replace(
  /c\.user\.id === usr\.id/,
  `c.id === ('u_' + usr.id)`
);

// 11. WS Subscriptions Read
content = content.replace(
  /mensajesApi\.getConversacion\(sel\.user\.id\)/g,
  `mensajesApi.getConversacion(sel.user!.id)`
);

// 12. Fix selected checks in Render
content = content.replace(/selected\.user\.id/g, `(selected.isGroup ? selected.grupo?.id : selected.user?.id)`);
content = content.replace(/c\.user\.id/g, `c.id`);
content = content.replace(/c\.user\.nombre/g, `c.name`);
content = content.replace(/c\.user\.apellido/g, `''`);
content = content.replace(/c\.user\.role/g, `c.roleColor`);
content = content.replace(/getAvatarColor\(c\.roleColor\)/g, `c.roleColor`);
content = content.replace(/selected\.user\.nombre/g, `selected.name`);
content = content.replace(/selected\.user\.apellido/g, `''`);
content = content.replace(/getAvatarColor\(selected\.user\.role\)/g, `selected.roleColor`);
content = content.replace(/selected\.user\.role\.replace\('ROLE_', ''\)/g, `(selected.isGroup ? 'Grupo de Asignatura' : selected.user?.role.replace('ROLE_', ''))`);
content = content.replace(/isOnline\(\(selected\.isGroup \? selected\.grupo\?\.id : selected\.user\?\.id\)\)/g, `(!selected.isGroup && selected.user ? isOnline(selected.user.id) : false)`);

content = content.replace(
  `          {/* Search box */}`,
  `        {/* Create Group Button */}
        <div className="px-3 py-2 bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 flex gap-2">
          <button 
             onClick={() => setShowCreateGroup(true)}
             className="w-full flex items-center justify-center gap-2 py-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-medium rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Nuevo Grupo
          </button>
        </div>

        {/* Search box */}`
);

// Add modal render
content = content.replace(
  `      {/* ========== RIGHT PANEL: Chat ========== */}`,
  `      {showCreateGroup && (
        <CreateChatGrupoModal 
          onClose={() => setShowCreateGroup(false)} 
          onSuccess={() => {
            setShowCreateGroup(false);
            window.location.reload(); // Quick reload to fetch new groups
          }} 
        />
      )}
      {/* ========== RIGHT PANEL: Chat ========== */}`
);


fs.writeFileSync('frontend/src/pages/ChatPage.tsx', content);
