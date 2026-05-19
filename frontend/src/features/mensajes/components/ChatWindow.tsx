import type { Usuario } from '../../auth/types';
import type { Mensaje } from '../types';
import { formatTime } from '../../../shared/utils/formatters';

type ChatWindowProps = {
  selectedUser: Usuario | null;
  conversacion: Mensaje[];
  nuevoMensaje: string;
  onNuevoMensajeChange: (value: string) => void;
  onEnviar: () => void;
  me: Usuario | null;
};

export default function ChatWindow({ selectedUser, conversacion, nuevoMensaje, onNuevoMensajeChange, onEnviar, me }: ChatWindowProps) {
  if (!selectedUser) {
    return (
      <div className="lg:col-span-2 rounded-xl bg-white dark:bg-navy-950 shadow-sm flex flex-col overflow-hidden border border-gray-200 dark:border-navy-900 transition-colors">
        <div className="flex-1 flex items-center justify-center bg-gray-50/50 dark:bg-navy-900/20">
          <div className="text-center">
            <div className="text-4xl mb-3 opacity-50">💬</div>
            <p className="text-gray-500 dark:text-gray-400 font-medium">
              Selecciona una conversación o busca un usuario
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="lg:col-span-2 rounded-xl bg-white dark:bg-navy-950 shadow-sm flex flex-col overflow-hidden border border-gray-200 dark:border-navy-900 transition-colors">
      {/* Chat header */}
      <div className="px-4 py-3 border-b border-gray-200 dark:border-navy-900 flex items-center gap-3 bg-gray-50/50 dark:bg-navy-900/50">
        <div className="w-10 h-10 rounded-full bg-navy-900 dark:bg-sky-500 flex items-center justify-center text-white text-sm font-bold shadow-inner">
          {selectedUser.nombre ? selectedUser.nombre.charAt(0) : '?'}
        </div>
        <div>
          <h4 className="font-bold text-navy-900 dark:text-white text-sm">
            {selectedUser.nombre} {selectedUser.apellido}
          </h4>
          <p className="text-[10px] text-gray-500 dark:text-sky-400 uppercase tracking-widest font-bold">
            @{selectedUser.username}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/30 dark:bg-navy-900/10">
        {conversacion.length === 0 && (
          <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-12">
            No hay mensajes aún. ¡Envía el primero!
          </p>
        )}
        {conversacion.map((m) => {
          const isMine = me && m.remitenteId === me.id;
          return (
            <div key={m.id} className={'flex ' + (isMine ? 'justify-end' : 'justify-start')}>
              <div
                className={
                  'max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm shadow-sm ' +
                  (isMine
                    ? 'bg-sky-500 text-white rounded-br-sm'
                    : 'bg-white dark:bg-navy-900 text-navy-900 dark:text-white rounded-bl-sm border border-gray-100 dark:border-navy-800')
                }
              >
                <p className="leading-relaxed">{m.contenido}</p>
                <p
                  className={
                    'text-[10px] mt-1 font-medium ' +
                    (isMine ? 'text-sky-100' : 'text-gray-400 dark:text-gray-500')
                  }
                >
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
          onChange={(e) => onNuevoMensajeChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onEnviar();
          }}
          className="flex-1 rounded-lg border border-gray-300 dark:border-navy-800 bg-gray-50 dark:bg-navy-900 px-4 py-2 text-sm text-navy-900 dark:text-white placeholder-gray-400 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors"
        />
        <button
          onClick={onEnviar}
          disabled={!nuevoMensaje.trim()}
          className="rounded-lg bg-sky-500 px-5 py-2 text-sm font-bold text-white hover:bg-sky-600 disabled:opacity-50 transition shadow-sm"
        >
          Enviar
        </button>
      </div>
    </div>
  );
}
