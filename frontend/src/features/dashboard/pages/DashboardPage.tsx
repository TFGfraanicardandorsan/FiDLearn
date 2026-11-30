import { useAuth } from '../../auth/context/AuthContext';
import { useDashboard } from '../hooks/useDashboard';
import { StatsCard } from '../components/StatsCard';
import { FidquestPromo } from '../components/FidquestPromo';
import { CoursesSection } from '../components/CoursesSection';
import { DeadlinesSection } from '../components/DeadlinesSection';
import { AnnouncementsSection } from '../components/AnnouncementsSection';
import { ProgressSection } from '../components/ProgressSection';
import { StudentNextStep } from '../components/StudentNextStep';

function getGreeting() { const hour = new Date().getHours(); if (hour < 13) return 'Buenos días'; if (hour < 20) return 'Buenas tardes'; return 'Buenas noches'; }

export default function DashboardPage() {
  const { user } = useAuth();
  const { loading, error, cursos, upcoming, recentAnuncios, progresoList, cards } = useDashboard(user?.role);
  const isStudent = user?.role === 'ROLE_ESTUDIANTE';
  return <div className="space-y-8">
    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-semibold text-sky-600 dark:text-sky-400">{getGreeting()}</p><h2 className="mt-1 text-3xl font-bold tracking-tight text-navy-900 dark:text-white">{user?.username || 'Estudiante'}</h2><p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Organiza tu día y continúa por lo más importante.</p></div><p className="text-sm font-medium capitalize text-gray-500 dark:text-gray-400">{new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}</p></div>
    {loading ? <div aria-label="Cargando tu resumen" className="space-y-6"><div className="h-52 animate-pulse rounded-3xl bg-slate-200 dark:bg-navy-900" /><div className="grid gap-4 sm:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="h-40 animate-pulse rounded-2xl bg-slate-200 dark:bg-navy-900" />)}</div></div> : <>{error && <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">{error}</div>}{isStudent && <StudentNextStep next={upcoming[0]} hasCourses={cursos.length > 0} />}{!isStudent && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{cards.map((card) => <StatsCard key={card.label} card={card} />)}</div>}<CoursesSection cursos={cursos} canCreateCourse={user?.role === 'ROLE_ADMIN'} isStudent={isStudent} /><div className="grid gap-5 lg:grid-cols-2"><DeadlinesSection upcoming={upcoming} /><AnnouncementsSection recentAnuncios={recentAnuncios} /></div><ProgressSection progresoList={progresoList} /><FidquestPromo /></>}
  </div>;
}
