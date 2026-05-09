import { useAuth } from '../../auth/context/AuthContext';
import { useDashboard } from '../hooks/useDashboard';
import { StatsCard } from '../components/StatsCard';
import { FidquestPromo } from '../components/FidquestPromo';
import { CoursesSection } from '../components/CoursesSection';
import { DeadlinesSection } from '../components/DeadlinesSection';
import { AnnouncementsSection } from '../components/AnnouncementsSection';
import { ProgressSection } from '../components/ProgressSection';
// cards ahora se calculan en el hook useDashboard

export default function DashboardPage() {
  const { user } = useAuth();
  const { loading, cursos, upcoming, recentAnuncios, progresoList, cards } = useDashboard();

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Hola, {user ? user.username : ''}!</h2>
        <p className="text-gray-500 dark:text-gray-400">Bienvenido al Aula Virtual FiDLearn</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-500 border-t-transparent" />
        </div>
      ) : (
        <div>
          <FidquestPromo />

          {/* Stats cards */}
          <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((card) => (
              <StatsCard key={card.label} card={card} />
            ))}
          </div>

          {/* Mis Cursos */}
          <CoursesSection cursos={cursos} canCreateCourse={user?.role === 'ROLE_ADMIN'} />

          {/* Enhanced sections row */}
          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            <DeadlinesSection upcoming={upcoming} />
            <AnnouncementsSection recentAnuncios={recentAnuncios} />
          </div>

          {/* Progress summary */}
          <ProgressSection progresoList={progresoList} />
        </div>
      )}
    </div>
  );
}
