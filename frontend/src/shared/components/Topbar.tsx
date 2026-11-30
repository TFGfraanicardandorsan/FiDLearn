import { Link } from 'react-router-dom';
import type { Notificacion } from '../../features/notificaciones/types';
import { NotificationBell } from '../../features/notificaciones/components/NotificationBell';
import { NotificationDropdown } from '../../features/notificaciones/components/NotificationDropdown';

type TopbarProps = { onOpenSidebar: () => void; dark: boolean; onToggleTheme: () => void; title: string; context: string; username?: string; notifCount: number; notifOpen: boolean; notifications: Notificacion[]; onToggleNotifications: () => void; onMarkAllRead: () => void; onNotificationClick: (notification: Notificacion) => void };

export function Topbar({ onOpenSidebar, dark, onToggleTheme, title, context, username, notifCount, notifOpen, notifications, onToggleNotifications, onMarkAllRead, onNotificationClick }: TopbarProps) {
  return (
    <header className="sticky top-0 z-20 flex h-20 items-center gap-3 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl dark:border-navy-900 dark:bg-navy-950/90 sm:px-6 lg:px-8">
      <button className="rounded-xl p-2.5 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-navy-900 lg:hidden" onClick={onOpenSidebar} aria-label="Abrir menú principal"><svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg></button>
      <div className="min-w-0"><h1 className="truncate text-lg font-bold tracking-tight text-navy-900 dark:text-white sm:text-xl">{title}</h1><p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">{context}</p></div><div className="flex-1" />
      <div className="relative"><NotificationBell count={notifCount} onClick={onToggleNotifications} /><NotificationDropdown open={notifOpen} notifications={notifications} onMarkAllRead={onMarkAllRead} onNotificationClick={onNotificationClick} /></div>
      <button onClick={onToggleTheme} className="rounded-xl p-2.5 text-gray-500 transition hover:bg-gray-100 hover:text-navy-900 dark:text-gray-300 dark:hover:bg-navy-900 dark:hover:text-white" title={dark ? 'Usar modo claro' : 'Usar modo oscuro'} aria-label={dark ? 'Usar modo claro' : 'Usar modo oscuro'}>{dark ? <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg> : <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>}</button>
      <Link to="/perfil" className="hidden h-10 w-10 items-center justify-center rounded-full bg-navy-900 text-sm font-bold text-white transition hover:bg-navy-800 dark:bg-sky-500 sm:flex" aria-label="Abrir preferencias">{username?.slice(0, 1).toUpperCase() || 'U'}</Link>
    </header>
  );
}
