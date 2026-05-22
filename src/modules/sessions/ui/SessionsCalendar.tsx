import { useState, useEffect, useMemo } from 'react';
import { ClassService, type ClassBlueprint } from '../../classes/services/class.service';
import { TierService, type Tier } from '../../tiers/services/tier.service';
import { SessionRow } from './SessionRow';
import { Calendar as CalendarIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../auth/application/AuthContext';

// Map from JS getDay() (0=Sun) to the backend 3-letter abbreviations
const JS_DAY_TO_KEY: Record<number, string> = {
  0: 'SUN',
  1: 'MON',
  2: 'TUE',
  3: 'WED',
  4: 'THU',
  5: 'FRI',
  6: 'SAT',
};

/** Genera un ID determinista de sesión para una clase en una fecha dada */
const makeSessionId = (classId: string, date: Date) =>
  `${classId}--${date.toISOString().split('T')[0]}`;

export interface GeneratedSession {
  id: string;
  classId: string;
  startTime: string;
  endTime: string;
  status: 'SCHEDULED' | 'CANCELED';
  currentCapacity: number;
  isCyclic: boolean;
}

export const SessionsCalendar = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [allClasses, setAllClasses] = useState<ClassBlueprint[]>([]);
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [canceledSessionIds, setCanceledSessionIds] = useState<Set<string>>(new Set());

  // 5-day window starting from today
  const days = useMemo(() => {
    return Array.from({ length: 5 }).map((_, i) => {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() + i);
      return d;
    });
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [classData, tiersData] = await Promise.all([
          ClassService.getAll(),
          TierService.getAll(),
        ]);
        setAllClasses(classData);
        setTiers(tiersData);
      } catch (err: any) {
        setError(err.message || 'Error cargando datos');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  /** Genera las sesiones virtuales para un día concreto */
  const getSessionsForDay = (day: Date): GeneratedSession[] => {
    const dayKey = JS_DAY_TO_KEY[day.getDay()];
    const dayStr = day.toISOString().split('T')[0]; // YYYY-MM-DD

    const sessions: GeneratedSession[] = [];

    for (const cls of allClasses) {
      if (!cls.isActive || !cls.recurrence) continue;

      const { frequency, daysOfWeek, startDate, startTime, duration } = cls.recurrence;
      const classStartDate = new Date(startDate);
      classStartDate.setHours(0, 0, 0, 0);

      let matches = false;

      if (frequency === 'WEEKLY') {
        // La clase es cíclica: coincide si el día de la semana está en daysOfWeek
        // y la serie ya empezó (startDate <= day)
        matches = daysOfWeek.includes(dayKey) && classStartDate <= day;
      } else if (frequency === 'ONCE') {
        // Clase única: coincide solo si la fecha exacta coincide
        const classDayStr = classStartDate.toISOString().split('T')[0];
        matches = classDayStr === dayStr;
      }

      if (!matches) continue;

      // Calcular startTime y endTime como ISO strings del día seleccionado
      const [h, m] = startTime.split(':').map(Number);
      const startDt = new Date(day);
      startDt.setHours(h, m, 0, 0);
      const endDt = new Date(startDt);
      endDt.setMinutes(endDt.getMinutes() + parseInt(duration, 10));

      const sessionId = makeSessionId(cls.id, day);

      sessions.push({
        id: sessionId,
        classId: cls.id,
        startTime: startDt.toISOString(),
        endTime: endDt.toISOString(),
        status: canceledSessionIds.has(sessionId) ? 'CANCELED' : 'SCHEDULED',
        currentCapacity: 0,
        isCyclic: frequency === 'WEEKLY',
      });
    }

    // Ordenar por hora de inicio
    return sessions.sort(
      (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    );
  };

  const handleCancelSession = (sessionId: string) => {
    setCanceledSessionIds(prev => new Set([...prev, sessionId]));
  };

  if (loading) return <div className="text-center p-16 text-gray-400">{t('calendar.loading')}</div>;
  if (error) return <div className="text-red-400 text-center p-16">{error}</div>;

  const dateFormatter = new Intl.DateTimeFormat(i18n.language, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const selectedDay = days[selectedDayIndex];
  const targetDateStr = dateFormatter.format(selectedDay);
  const daySessions = getSessionsForDay(selectedDay);

  // Build a tier map for SessionRow
  const tierMap = Object.fromEntries(tiers.map(t => [t.id, t.name]));
  const classesMap = Object.fromEntries(
    allClasses.map(c => [
      c.id,
      {
        id: c.id,
        title: c.title,
        capacity: c.capacity,
        tierName: c.minMembershipTierId ? (tierMap[c.minMembershipTierId] ?? t('classes.detail.public')) : t('classes.detail.public'),
      },
    ])
  );

  return (
    <div className="flex flex-col flex-1 w-full">
      {/* ── Day Picker ─────────────────────────────── */}
      <div className="bg-[#e5e7eb] w-full px-4 md:px-8 py-2 mb-8 flex items-center justify-center sm:justify-start gap-4 md:gap-8 overflow-x-auto border-b border-gray-300">
        {days.map((day, idx) => {
          const isSelected = idx === selectedDayIndex;
          const dayName = new Intl.DateTimeFormat(i18n.language, { weekday: 'short' })
            .format(day)
            .substring(0, 3);
          const dayNumber = day.getDate();
          return (
            <button
              key={idx}
              onClick={() => setSelectedDayIndex(idx)}
              aria-pressed={isSelected}
              aria-label={dateFormatter.format(day)}
              className={`flex flex-col items-center justify-center py-2 px-4 min-w-[60px] md:min-w-[72px] transition-all cursor-pointer border-none bg-transparent ${
                isSelected
                  ? 'text-black font-black scale-105'
                  : 'text-gray-500 hover:text-gray-800 font-bold'
              }`}
            >
              <span className="text-[10px] uppercase tracking-widest mb-1">{dayName}</span>
              <span className="text-xl md:text-2xl font-black">{dayNumber}</span>
            </button>
          );
        })}
      </div>

      {/* ── Session List ────────────────────────────── */}
      <div className="px-4 md:px-8 max-w-5xl mx-auto w-full">
        <div className="text-left mb-6">
          <h1 className="text-3xl md:text-5xl text-black font-black uppercase tracking-tighter mb-2 leading-none">
            {t('calendar.title')}
          </h1>
          <p className="text-gray-500 font-bold uppercase tracking-widest text-[10px] md:text-xs">
            {t('calendar.subtitle')}
          </p>
        </div>

        <div className="flex flex-col gap-0 bg-[#121212] p-4 md:p-8 rounded-sm border-t-2 border-[#d21919]">
          <h3 className="text-sm text-gray-400 border-b border-[#3f1010] pb-4 mb-4 flex items-center gap-2 uppercase tracking-widest font-bold">
            <CalendarIcon size={16} className="text-[#d21919]" aria-hidden="true" />
            {targetDateStr}
          </h3>

          {daySessions.length === 0 ? (
            <div className="text-center p-8 text-gray-500 uppercase tracking-widest text-sm font-bold">
              {t('calendar.emptySubtitle')}
            </div>
          ) : (
            <div className="flex flex-col">
              {daySessions.map((session, index) => (
                <SessionRow
                  key={session.id}
                  session={session}
                  classData={classesMap[session.classId]}
                  index={index}
                  isAdmin={isAdmin}
                  onCancelSession={handleCancelSession}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
