import { useState, useEffect } from 'react';
import { ClassService, type ClassBlueprint } from '../services/class.service';
import { TierService, type Tier } from '../../tiers/services/tier.service';
import { DisciplineService, type Discipline } from '../../disciplines/services/discipline.service';
import { UserService } from '../../users/services/user.service';
import type { User } from '../../auth/application/AuthContext';
import { Clock, Calendar, Users, Eye } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useDisclosure } from '@mantine/hooks';
import { ClassDetailModal } from './ClassDetailModal';

export const ClassesList = () => {
  const { t } = useTranslation();
  const [classes, setClasses] = useState<ClassBlueprint[]>([]);
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [instructors, setInstructors] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [viewingClass, setViewingClass] = useState<ClassBlueprint | null>(null);
  const [detailOpened, { open: openDetail, close: closeDetail }] = useDisclosure(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [classesData, tiersData, disciplinesData, instructorsData] = await Promise.all([
          ClassService.getAll(),
          TierService.getAll(),
          DisciplineService.getAll(),
          UserService.getInstructors(),
        ]);
        setClasses(classesData);
        setTiers(tiersData);
        setDisciplines(disciplinesData);
        setInstructors(instructorsData);
      } catch (err: any) {
        setError(err.message || 'Error');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleOpenDetail = (c: ClassBlueprint) => {
    setViewingClass(c);
    openDetail();
  };

  const handleCloseDetail = () => {
    closeDetail();
    setViewingClass(null);
  };

  if (loading) return <div className="text-center p-8 text-gray-400">{t('classes.loading')}</div>;
  if (error) return <div className="text-red-400">{error}</div>;
  if (classes.length === 0) return <div className="text-gray-400">{t('classes.empty')}</div>;

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {classes.map(c => (
          <div
            key={c.id}
            onClick={() => handleOpenDetail(c)}
            className="glass-card p-6 cursor-pointer hover:border-blue-500/30 transition-all hover:shadow-[0_0_30px_rgba(59,130,246,0.1)]"
          >
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-medium text-white m-0">{c.title}</h2>
              {c.minMembershipTierId && (
                <span className="tag-badge">
                  {tiers.find(t => t.id === c.minMembershipTierId)?.name ?? 'Nivel'}
                </span>
              )}
            </div>
            <p className="text-gray-400 text-sm mb-4 line-clamp-2">{c.notes}</p>

            <div className="flex flex-col gap-2 bg-black/20 p-4 rounded-xl">
              {c.recurrence ? (
                <>
                  <div className="flex items-center gap-2 text-sm text-gray-300">
                    <Calendar size={16} className="text-blue-500" />
                    <span>{c.recurrence.daysOfWeek.join(', ')}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-300">
                    <Clock size={16} className="text-blue-500" />
                    <span>{c.recurrence.startTime} ({c.recurrence.durationMinutes} min)</span>
                  </div>
                </>
              ) : (
                <span className="text-sm text-gray-400">{t('classes.noSchedule')}</span>
              )}

              <div className="flex items-center gap-2 text-sm mt-2 text-gray-300">
                <Users size={16} className="text-blue-500" />
                <span>{t('classes.capacity')}: {c.capacity}</span>
              </div>

              <div className="flex items-center gap-1 mt-2 text-blue-400/50 text-[10px]">
                <Eye size={10} />
                <span>Clic para ver detalle</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ClassDetailModal
        classBlueprint={viewingClass}
        opened={detailOpened}
        onClose={handleCloseDetail}
        tiers={tiers}
        disciplines={disciplines}
        instructors={instructors}
      />
    </>
  );
};
