import type { Notificacion } from '../types';

type NotificacionesListProps = {
  notifications: Notificacion[];
  onNotificationClick: (notification: Notificacion) => void;
};

const iconMap: Record<string, string> = {
  INFO: 'ℹ️',
  ANUNCIO: '📢',
  TAREA: '📝',
  CALIFICACION: '📊',
  MENSAJE: '💬',
  LOGRO: '🏆',
};

export function NotificacionesList({ notifications, onNotificationClick }: NotificacionesListProps) {
  if (notifications.length === 0) {
    return <p className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">No hay notificaciones nuevas</p>;
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {notifications.slice(0, 10).map((notification) => (
        <div
          key={notification.id}
          className="cursor-pointer border-b border-gray-100 px-4 py-3 hover:bg-gray-50 dark:border-navy-900 dark:hover:bg-navy-900/50"
          onClick={() => onNotificationClick(notification)}
        >
          <div className="flex items-start gap-2">
            <span className="text-sm">{iconMap[notification.tipo] || 'ℹ️'}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-gray-900 dark:text-white">{notification.titulo}</p>
              <p className="truncate text-xs text-gray-500 dark:text-gray-400">{notification.mensaje}</p>
              <p className="mt-0.5 text-xs text-gray-400 dark:text-gray-500">
                {notification.fechaCreacion.substring(0, 16).replace('T', ' ')}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
