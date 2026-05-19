import type { Notificacion } from '../../features/notificaciones/types';
import { NotificationBell } from '../../features/notificaciones/components/NotificationBell';
import { NotificationDropdown } from '../../features/notificaciones/components/NotificationDropdown';

type TopbarProps = {
  onOpenSidebar: () => void;
  dark: boolean;
  onToggleTheme: () => void;
  title: string;
  notifCount: number;
  notifOpen: boolean;
  notifications: Notificacion[];
  onToggleNotifications: () => void;
  onMarkAllRead: () => void;
  onNotificationClick: (notification: Notificacion) => void;
};

export function Topbar({ onOpenSidebar, dark, onToggleTheme, title,
  notifCount,notifOpen,notifications,onToggleNotifications,onMarkAllRead,
  onNotificationClick }: TopbarProps) {
  return (
    <header className="flex h-16 items-center gap-4 border-b border-gray-200 bg-white px-4 shadow-sm transition-colors dark:border-navy-900 dark:bg-navy-950 lg:px-6">
      <button className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-navy-900 lg:hidden" onClick={onOpenSidebar}>
        <svg className="h-6 w-6 text-gray-600 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <h1 className="text-lg font-semibold text-navy-900 dark:text-white">{title}</h1>

      <div className="flex-1" />

      <div className="relative">
        <NotificationBell count={notifCount} onClick={onToggleNotifications} />
        <NotificationDropdown
          open={notifOpen}
          notifications={notifications}
          onMarkAllRead={onMarkAllRead}
          onNotificationClick={onNotificationClick}
        />
      </div>

      <button
        onClick={onToggleTheme}
        className="rounded-lg p-2 transition hover:bg-gray-100 dark:hover:bg-navy-900"
        title={dark ? 'Modo claro' : 'Modo oscuro'}
      >
        {dark ? (
          <svg className="h-5 w-5 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        ) : (
          <svg className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
        )}
      </button>
    </header>
  );
}
