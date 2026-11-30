import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../features/auth/context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNotificaciones } from '../../features/notificaciones/hooks/useNotificaciones';
import type { Notificacion } from '../../features/notificaciones/types';
import { Sidebar, type NavItem } from '../components/Sidebar';
import { Topbar } from '../components/Topbar';
import { StudentGuide } from '../components/StudentGuide';

const allNavItems: NavItem[] = [
  { to: '/', label: 'Inicio', icon: 'home', section: 'Tu día', roles: null },
  { to: '/asignaturas', label: 'Mis asignaturas', icon: 'book', section: 'Tu día', roles: null },
  { to: '/calendario', label: 'Calendario', icon: 'calendar', section: 'Tu día', roles: null },
  { to: '/calificaciones', label: 'Calificaciones', icon: 'chart', section: 'Tu día', roles: null },
  { to: '/chat', label: 'Mensajes', icon: 'message', section: 'Comunicación', roles: null },
  { to: '/anuncios', label: 'Avisos', icon: 'bell', section: 'Comunicación', roles: null },
  { to: '/fidquest', label: 'FiDQuest', icon: 'game', section: 'Explora', roles: null },
  { to: '/logros', label: 'Mis logros', icon: 'award', section: 'Explora', roles: null },
  { to: '/seguimiento', label: 'Seguimiento', icon: 'alert', section: 'Gestión', roles: ['ROLE_ADMIN', 'ROLE_PROFESOR'] },
  { to: '/usuarios', label: 'Usuarios', icon: 'users', section: 'Gestión', roles: ['ROLE_ADMIN', 'ROLE_PROFESOR'] },
  { to: '/grados', label: 'Grados', icon: 'school', section: 'Gestión', roles: ['ROLE_ADMIN'] },
  { to: '/clases', label: 'Clases', icon: 'calendar', section: 'Gestión', roles: ['ROLE_ADMIN', 'ROLE_PROFESOR'] },
  { to: '/valoraciones', label: 'Valoraciones', icon: 'star', section: 'Gestión', roles: ['ROLE_ADMIN', 'ROLE_PROFESOR'] },
  { to: '/materiales', label: 'Materiales', icon: 'folder', section: 'Gestión', roles: ['ROLE_ADMIN', 'ROLE_PROFESOR'] },
  { to: '/banks', label: 'Banco de preguntas', icon: 'clipboard', section: 'Gestión', roles: ['ROLE_ADMIN', 'ROLE_PROFESOR'] },
];

const pageTitles: Record<string, { title: string; context: string }> = {
  '/': { title: 'Inicio', context: 'Tu resumen académico' },
  '/asignaturas': { title: 'Mis asignaturas', context: 'Contenido y actividad del curso' },
  '/calendario': { title: 'Calendario', context: 'Fechas y próximos eventos' },
  '/calificaciones': { title: 'Calificaciones', context: 'Tu evolución académica' },
  '/chat': { title: 'Mensajes', context: 'Conversaciones de clase' },
  '/mensajes': { title: 'Mensajes', context: 'Conversaciones de clase' },
  '/anuncios': { title: 'Avisos', context: 'Novedades importantes' },
  '/fidquest': { title: 'FiDQuest', context: 'Aprende jugando' },
  '/logros': { title: 'Mis logros', context: 'Tu esfuerzo y progreso' },
  '/perfil': { title: 'Preferencias', context: 'Cuenta y accesibilidad' },
};

export default function Layout() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const guideStorageKey = `fidlearn-guide-seen:${user?.username || 'student'}`;
  const [guideOpen, setGuideOpen] = useState(false);
  const { count: notifCount, open: notifOpen, notifications, toggleNotifications, markAllRead, markOneRead } = useNotificaciones();

  const navItems = useMemo(() => allNavItems.filter((item) => !item.roles || Boolean(user && item.roles.includes(user.role))), [user]);

  useEffect(() => {
    setSidebarOpen(false);
    const exact = pageTitles[location.pathname];
    document.title = `${exact?.title || (location.pathname.startsWith('/asignaturas/') ? 'Asignatura' : 'FiDLearn')} · FiDLearn`;
  }, [location.pathname]);

  useEffect(() => {
    if (user?.role === 'ROLE_ESTUDIANTE' && localStorage.getItem(guideStorageKey) !== 'true') setGuideOpen(true);
  }, [guideStorageKey, user?.role]);

  const closeGuide = () => { localStorage.setItem(guideStorageKey, 'true'); setGuideOpen(false); };
  const handleLogout = () => { logout(); navigate('/login'); };
  const handleNotificationClick = async (notification: Notificacion) => { await markOneRead(notification.id); if (notification.enlace) navigate(notification.enlace); };
  const currentPage = pageTitles[location.pathname] || (location.pathname.startsWith('/asignaturas/') ? { title: 'Asignatura', context: 'Contenido de la materia' } : { title: 'FiDLearn', context: 'Aula virtual' });

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-black dark:text-white">
      {sidebarOpen && <button aria-label="Cerrar menú" className="fixed inset-0 z-20 bg-navy-950/60 backdrop-blur-sm lg:hidden" onClick={() => setSidebarOpen(false)} />}
      <Sidebar open={sidebarOpen} navItems={navItems} username={user?.username} role={user?.role} onClose={() => setSidebarOpen(false)} onLogout={handleLogout} onOpenGuide={user?.role === 'ROLE_ESTUDIANTE' ? () => setGuideOpen(true) : undefined} />
      <div className="flex min-w-0 flex-1 flex-col lg:pl-72">
        <Topbar onOpenSidebar={() => setSidebarOpen(true)} dark={dark} onToggleTheme={toggle} title={currentPage.title} context={currentPage.context} username={user?.username} notifCount={notifCount} notifOpen={notifOpen} notifications={notifications} onToggleNotifications={toggleNotifications} onMarkAllRead={markAllRead} onNotificationClick={handleNotificationClick} />
        <main id="main-content" className="flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-8"><div className="mx-auto w-full max-w-7xl"><Outlet /></div></main>
      </div>
      <StudentGuide open={guideOpen} onClose={closeGuide} />
    </div>
  );
}
