import { Outlet, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../../features/auth/context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNotificaciones } from '../../features/notificaciones/hooks/useNotificaciones';
import type { Notificacion } from '../../features/notificaciones/types';
import { Sidebar } from '../components/Sidebar';
import { Topbar } from '../components/Topbar';

const allNavItems = [
  { to: '/', label: 'Dashboard', icon: '🏠', roles: null },
  { to: '/anuncios', label: 'Mis anuncios', icon: '📢', roles: null },
  { to: '/asignaturas', label: 'Asignaturas', icon: '📚', roles: null },
  { to: '/calendario', label: 'Calendario', icon: '📆', roles: null },
  { to: '/chat', label: 'Chat', icon: '🟢', roles: null },
  { to: '/mensajes', label: 'Mensajes', icon: '💬', roles: null },
  { to: '/calificaciones', label: 'Calificaciones', icon: '📊', roles: null },
  { to: '/logros', label: 'Logros', icon: '🏆', roles: null },
  { to: '/perfil', label: 'Perfil', icon: '⚙️', roles: null },
  { to: '/fidquest', label: 'FiDQuest', icon: '🎮', roles: null },
  { to: '/usuarios', label: 'Usuarios', icon: '👥', roles: ['ROLE_ADMIN', 'ROLE_PROFESOR'] },
  { to: '/grados', label: 'Grados', icon: '🎓', roles: ['ROLE_ADMIN'] },
  { to: '/clases', label: 'Clases', icon: '📅', roles: ['ROLE_ADMIN', 'ROLE_PROFESOR'] },
  { to: '/valoraciones', label: 'Valoraciones', icon: '⭐', roles: ['ROLE_ADMIN', 'ROLE_PROFESOR'] },
  { to: '/materiales', label: 'Materiales', icon: '📂', roles: ['ROLE_ADMIN', 'ROLE_PROFESOR'] },
  { to: '/banks', label: 'Bancos de Preguntas', icon: '📋', roles: ['ROLE_ADMIN', 'ROLE_PROFESOR'] },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { count: notifCount, open: notifOpen, notifications, toggleNotifications, markAllRead, markOneRead } = useNotificaciones();

  // Filter nav items by role
  const navItems = allNavItems.filter(function (item) {
    if (!item.roles) return true;
    return user && item.roles.indexOf(user.role) !== -1;
  });

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleNotificationClick = async (notification: Notificacion) => {
    await markOneRead(notification.id);
    if (notification.enlace) {
      navigate(notification.enlace);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-black transition-colors">
      {sidebarOpen && <div className="fixed inset-0 z-20 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <Sidebar
        open={sidebarOpen}
        navItems={navItems}
        username={user?.username}
        role={user?.role}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar
          onOpenSidebar={() => setSidebarOpen(true)}
          dark={dark}
          onToggleTheme={toggle}
          title="FiDLearn — Aula Virtual"
          notifCount={notifCount}
          notifOpen={notifOpen}
          notifications={notifications}
          onToggleNotifications={toggleNotifications}
          onMarkAllRead={markAllRead}
          onNotificationClick={handleNotificationClick}
        />

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 bg-slate-50 dark:bg-black">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
