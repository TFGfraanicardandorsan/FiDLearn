import { useEffect, useState } from 'react';
import type { Mensaje } from '../types';
import type { Usuario } from '../../auth/types';
import { usuariosApi } from '../../auth/api/endpointsApi';
import { mensajesApi } from '../api/mensajes';

export type ContactInfo = {
  user: Usuario;
  lastMessage: Mensaje;
  unread: number;
};

export function useMensajes() {
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [selectedUser, setSelectedUser] = useState<Usuario | null>(null);
  const [conversacion, setConversacion] = useState<Mensaje[]>([]);
  const [nuevoMensaje, setNuevoMensaje] = useState('');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [me, setMe] = useState<Usuario | null>(null);

  useEffect(() => {
    Promise.all([
      mensajesApi.getAll(),
      usuariosApi.getAll(),
      usuariosApi.me(),
    ])
      .then((results) => {
        setMensajes(results[0].data);
        setUsuarios(results[1].data);
        setMe(results[2].data);
      })
      .catch(() => {})
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const selectUser = (u: Usuario) => {
    setSelectedUser(u);
    if (me) {
      mensajesApi
        .getConversacion(u.id)
        .then((res) => {
          setConversacion(res.data);
          mensajesApi.marcarLeidos(u.id).catch(() => {});
        })
        .catch(() => {});
    }
  };

  const enviar = async () => {
    if (!nuevoMensaje.trim() || !selectedUser || !me) return;
    try {
      const res = await mensajesApi.enviar({
        contenido: nuevoMensaje,
        destinatarioId: selectedUser.id,
      });
      setConversacion([...conversacion, res.data]);
      setNuevoMensaje('');
    } catch {
      // silently fail on send
    }
  };

  const getContacts = (): ContactInfo[] => {
    if (!me) return [];
    const contactMap: Record<number, ContactInfo> = {};

    mensajes.forEach((m) => {
      const contactId = m.remitenteId === me.id ? m.destinatarioId : m.remitenteId;
      const contactName = (m.remitenteId === me.id ? m.destinatarioNombre : m.remitenteNombre) || '';

      if (contactId === undefined || contactId === null) {
        return;
      }

      if (!contactMap[contactId]) {
        const usr = usuarios.find((u) => u.id === contactId);
        contactMap[contactId] = {
          user: usr || {
            id: contactId,
            username: '',
            nombre: contactName,
            apellido: '',
            email: '',
            telefono: '',
            role: '',
            puntuacion: 0,
            avatar: null,
            easyReadingMode: false,
          },
          lastMessage: m,
          unread: 0,
        };
      }
      if (!m.leido && m.destinatarioId === me.id) {
        contactMap[contactId].unread++;
      }
    });

    return Object.values(contactMap).sort((a, b) =>
      a.lastMessage.fechaEnvio > b.lastMessage.fechaEnvio ? -1 : 1
    );
  };

  const contacts = getContacts();
  const filteredUsuarios = usuarios.filter((u) => {
    if (!me || u.id === me.id) return false;
    if (!search) return false;
    const full = (u.nombre + ' ' + u.apellido + ' ' + u.username).toLowerCase();
    return full.indexOf(search.toLowerCase()) >= 0;
  });

  return { mensajes, usuarios, selectedUser, conversacion, nuevoMensaje, loading, search,me,contacts,
    filteredUsuarios, selectUser, setSelectedUser, setNuevoMensaje, setSearch, enviar };
}
