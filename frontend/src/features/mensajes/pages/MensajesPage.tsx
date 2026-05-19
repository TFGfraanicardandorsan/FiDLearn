import { useMensajes } from '../hooks/useMensajes';
import ContactList from '../components/ContactList';
import ChatWindow from '../components/ChatWindow';

export default function MensajesPage() {
  const { selectedUser, conversacion, nuevoMensaje, loading, search, me, contacts,
    filteredUsuarios, selectUser, setNuevoMensaje, setSearch, enviar } = useMensajes();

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
        <ContactList
          search={search}
          onSearchChange={setSearch}
          contacts={contacts}
          filteredUsuarios={filteredUsuarios}
          selectedUser={selectedUser}
          onSelectUser={selectUser}
        />

        <ChatWindow
          selectedUser={selectedUser}
          conversacion={conversacion}
          nuevoMensaje={nuevoMensaje}
          onNuevoMensajeChange={setNuevoMensaje}
          onEnviar={enviar}
          me={me}
        />
      </div>
    </div>
  );
}
