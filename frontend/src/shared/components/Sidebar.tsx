import { NavLink } from 'react-router-dom';
import type { ReactNode } from 'react';

type NavItem = {
  to: string;
  label: string;
  icon: string;
  roles: string[] | null;
};

type SidebarProps = {
  open: boolean;
  navItems: NavItem[];
  username?: string;
  role?: string;
  onClose: () => void;
  onLogout: () => void;
  logo?: ReactNode;
};

export function Sidebar({ open, navItems, username, role, onClose, onLogout, logo }: SidebarProps) {
  return (
    <aside
      className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-navy-900 text-white transition-transform dark:bg-navy-950 lg:static lg:translate-x-0 ${
        open ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex h-20 items-center justify-center px-4">{logo ?? <img src="/logo.png" alt="FiDLearn" className="h-16 w-auto object-contain" />}</div>

      <nav className="scrollbar-thin scrollbar-thumb-navy-700 flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive
                  ? 'bg-navy-800 text-white shadow-sm dark:bg-sky-600'
                  : 'text-sky-100 hover:bg-navy-800 hover:text-white dark:text-gray-400 dark:hover:bg-navy-900 dark:hover:text-white'
              }`
            }
          >
            <span className="text-lg">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-navy-800 p-4 dark:border-navy-900">
        <div className="mb-2 text-sm text-sky-200 dark:text-gray-400">
          {username}{' '}
          <span className="rounded bg-navy-800 px-1.5 py-0.5 text-xs font-semibold text-sky-300 dark:bg-navy-900">
            {role?.replace('ROLE_', '')}
          </span>
        </div>
        <button
          onClick={onLogout}
          className="w-full rounded-lg border border-transparent bg-navy-800 px-3 py-2 text-sm font-medium transition hover:border-sky-500/30 hover:bg-navy-700 dark:bg-navy-900 dark:hover:bg-navy-800"
        >
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
