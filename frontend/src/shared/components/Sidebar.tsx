import { NavLink, Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { AppIcon, type IconName } from './AppIcon';

export type NavItem = { to: string; label: string; icon: IconName; section: string; roles: string[] | null };
type SidebarProps = { open: boolean; navItems: NavItem[]; username?: string; role?: string; onClose: () => void; onLogout: () => void; onOpenGuide?: () => void; logo?: ReactNode };
const roleNames: Record<string, string> = { ROLE_ESTUDIANTE: 'Estudiante', ROLE_PROFESOR: 'Profesor', ROLE_ADMIN: 'Administración' };

export function Sidebar({ open, navItems, username, role, onClose, onLogout, onOpenGuide, logo }: SidebarProps) {
  const sections = navItems.reduce<string[]>((result, item) => { if (!result.includes(item.section)) result.push(item.section); return result; }, []);
  return (
    <aside className={`fixed inset-y-0 left-0 z-30 flex w-72 flex-col border-r border-white/5 bg-navy-950 text-white shadow-2xl transition-transform duration-300 lg:translate-x-0 lg:shadow-none ${open ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex h-20 items-center px-6">{logo ?? <img src="/logo.png" alt="FiDLearn" className="h-14 w-auto object-contain brightness-0 invert" />}<button onClick={onClose} className="ml-auto rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden" aria-label="Cerrar menú">✕</button></div>
      <nav aria-label="Navegación principal" className="sidebar-scroll flex-1 overflow-y-auto px-4 pb-5 pt-2">
        {sections.map((section) => <div key={section} className="mb-5"><p className="mb-2 px-3 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-slate-500">{section}</p><div className="space-y-1">{navItems.filter((item) => item.section === section).map((item) => <NavLink key={item.to} to={item.to} end={item.to === '/'} onClick={onClose} className={({ isActive }) => `group flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-sky-500 text-white shadow-lg shadow-sky-950/20' : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'}`}><AppIcon name={item.icon} className="h-5 w-5 shrink-0" /><span>{item.label}</span></NavLink>)}</div></div>)}
      </nav>
      <div className="border-t border-white/10 p-4">
        {onOpenGuide && <button onClick={onOpenGuide} className="mb-3 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-white/[0.07] hover:text-white"><AppIcon name="help" className="h-5 w-5" /> Guía rápida</button>}
        <div className="rounded-2xl bg-white/[0.06] p-3"><div className="flex items-center gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-500 text-sm font-bold text-white">{username?.slice(0, 1).toUpperCase() || 'U'}</span><Link to="/perfil" onClick={onClose} className="min-w-0 flex-1 rounded-lg"><p className="truncate text-sm font-semibold text-white">{username}</p><p className="text-xs text-slate-400">{role ? roleNames[role] || role.replace('ROLE_', '') : ''}</p></Link><button onClick={onLogout} className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white" title="Cerrar sesión" aria-label="Cerrar sesión"><AppIcon name="logout" className="h-5 w-5" /></button></div></div>
      </div>
    </aside>
  );
}
