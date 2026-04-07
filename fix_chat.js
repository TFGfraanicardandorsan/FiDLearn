const fs = require('fs');

let content = fs.readFileSync('frontend/src/pages/ChatPage.tsx', 'utf8');

// Fix 173
content = content.replace(
  `user: usr || { id: contactId, username: '', nombre: contactName, apellido: '', email: '', telefono: '', role: '', puntuacion: 0, avatar: null }`,
  `user: usr || { id: contactId as number, username: '', nombre: contactName as string, apellido: '', email: '', telefono: '', role: '', puntuacion: 0, avatar: null } as Usuario`
);

// Fix 321
content = content.replace(
  `user: { id: contactId, username: '', nombre: mensaje.remitenteId === meData.id ? (mensaje.destinatarioNombre||'') : mensaje.remitenteNombre, apellido: '', email: '', telefono: '', role: '', puntuacion: 0, avatar: null }`,
  `user: { id: contactId as number, username: '', nombre: mensaje.remitenteId === meData.id ? (mensaje.destinatarioNombre||'') : mensaje.remitenteNombre, apellido: '', email: '', telefono: '', role: '', puntuacion: 0, avatar: null } as Usuario`
);

// Fix 349 and 353
content = content.replace(/contact\.user\.id/g, `contact.user!.id`);

// Fix 617
content = content.replace(
  /var active = selected && \(selected\.isGroup \? selected\.grupo\?\.id : selected\.user\?\.id\) === c\.id;/,
  `var active = selected && selected.id === c.id;`
);

// Fix 632
content = content.replace(
  /isOnline\(c\.id\)/g,
  `(!c.isGroup && c.user ? isOnline(c.user.id) : false)`
);

// Fix 867
content = content.replace(
  `theme={document.body.classList.contains('dark') ? 'dark' : 'light'}`,
  `theme={(document.body.classList.contains('dark') ? 'dark' : 'light') as any}`
);

fs.writeFileSync('frontend/src/pages/ChatPage.tsx', content);
