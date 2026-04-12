import { useState, useEffect } from 'react';
import { ClassService } from '../../classes/services/class.service';
import { SessionService, type SessionData } from '../services/session.service';
import { SessionRow, type ClassMappedData } from './SessionRow';
import { Calendar as CalendarIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const SessionsCalendar = () => {
  const { t, i18n } = useTranslation();
  const [sessions, setSessions] = useState<SessionData[]>([]);
  const [classesMap, setClassesMap] = useState<Record<string, ClassMappedData>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const classData = await ClassService.getAll();
        const map: Record<string, ClassMappedData> = {};
        classData.forEach(c => {
          map[c.id] = {
            id: c.id,
            name: c.name,
            totalCapacity: c.totalCapacity,
            minMembershipLevel: c.minMembershipLevel
          };
        });
        setClassesMap(map);

        const today = new Date();
        const nextWeek = new Date(today);
        nextWeek.setDate(today.getDate() + 7);

        const fromDate = today.toISOString();
        const toDate = nextWeek.toISOString();

        const sessionsData = await SessionService.getBetweenDates(fromDate, toDate);
        
        const sorted = sessionsData.sort((a, b) => 
          new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
        );
        
        setSessions(sorted);
      } catch (err: any) {
        setError(err.message || 'Error');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="text-center p-16 text-gray-400">{t('calendar.loading')}</div>;
  if (error) return <div className="text-error text-center p-16">{error}</div>;

  if (sessions.length === 0) {
    return (
      <div className="flex flex-col flex-1 p-4 md:p-8 max-w-7xl mx-auto items-center pt-24">
        <CalendarIcon size={48} className="text-white/20 mb-4" />
        <h2 className="text-2xl text-gray-200">{t('calendar.emptyTitle')}</h2>
        <p className="text-gray-400 text-center">{t('calendar.emptySubtitle')}</p>
      </div>
    );
  }

  const grouped: Record<string, SessionData[]> = {};
  const dateFormatter = new Intl.DateTimeFormat(i18n.language, {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  });

  sessions.forEach(s => {
    const dateStr = dateFormatter.format(new Date(s.startTime));
    if (!grouped[dateStr]) grouped[dateStr] = [];
    grouped[dateStr].push(s);
  });

  return (
    <div className="flex flex-col flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
      <div className="text-left mb-6 md:mb-8">
        <h1 className="text-3xl md:text-4xl text-white font-medium mb-2">{t('calendar.title')}</h1>
        <p className="text-gray-400">{t('calendar.subtitle')}</p>
      </div>

      <div className="flex flex-col gap-8">
        {Object.entries(grouped).map(([dateLabel, daySessions]) => (
          <div key={dateLabel}>
            <h3 className="text-xl text-gray-200 border-b-2 border-blue-500/20 pb-2 mb-4 flex items-center gap-2 capitalize">
              <CalendarIcon size={20} className="text-blue-500" />
              {dateLabel}
            </h3>
            
            <div className="flex flex-col gap-2">
              {daySessions.map(session => (
                <SessionRow 
                  key={session.id} 
                  session={session} 
                  classData={classesMap[session.classId]} 
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
