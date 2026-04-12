import { useState, useEffect } from 'react';
import { ClassService, type ClassBlueprint } from '../services/class.service';
import { Clock, Calendar, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const ClassesList = () => {
  const { t } = useTranslation();
  const [classes, setClasses] = useState<ClassBlueprint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const data = await ClassService.getAll();
        setClasses(data);
      } catch (err: any) {
        setError(err.message || 'Error');
      } finally {
        setLoading(false);
      }
    };
    fetchClasses();
  }, []);

  if (loading) return <div className="text-center p-8 text-gray-400">{t('classes.loading')}</div>;
  if (error) return <div className="text-red-400">{error}</div>;

  if (classes.length === 0) {
    return <div className="text-gray-400">{t('classes.empty')}</div>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {classes.map(c => (
        <div key={c.id} className="glass-card p-6">
          <div className="flex justify-between items-start mb-4">
            <h2 className="text-xl font-medium text-white m-0">{c.title}</h2>
            {c.minMembershipTierId && <span className="tag-badge">Tier {c.minMembershipTierId.slice(-4)}</span>}
          </div>
          <p className="text-gray-400 text-sm mb-4">{c.notes}</p>
          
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
          </div>
        </div>
      ))}
    </div>
  );
};
