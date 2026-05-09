import type { Notificacion } from '../types';
import { NotificacionesList } from './NotificacionesList';

type NotificationDropdownProps = {
  open: boolean;
  notifications: Notificacion[];
  onMarkAllRead: () => void;
  onNotificationClick: (notification: Notificacion) => void;
};

export function NotificationDropdown({ open, notifications, onMarkAllRead, onNotificationClick }: NotificationDropdownProps) {
  if (!open) return null;

  return (
    <div className="absolute right-0 top-12 z-50 flex max-h-96 w-80 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg dark:border-navy-900 dark:bg-navy-950">
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-navy-900">
        <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Notificaciones</h4>
        {notifications.length > 0 && (
          <button onClick={onMarkAllRead} className="text-xs text-sky-600 hover:underline dark:text-sky-400">
            Marcar todas como leídas
          </button>
        )}
      </div>
      <NotificacionesList notifications={notifications} onNotificationClick={onNotificationClick} />
    </div>
  );
}
