import { useState, useEffect, useMemo } from 'react';
import { ClassService, type ClassBlueprint } from '../services/class.service';
import { TierService, type Tier } from '../../tiers/services/tier.service';
import { DisciplineService, type Discipline } from '../../disciplines/services/discipline.service';
import { UserService } from '../../users/services/user.service';
import type { User } from '../../auth/application/AuthContext';
import { Clock, Calendar, Users, Eye, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useDisclosure } from '@mantine/hooks';
import { ClassDetailModal } from './ClassDetailModal';

interface ClassesListProps {
  /** Pre-selecciona una disciplina al montar el componente (ej. al navegar desde DisciplinesList) */
  initialDisciplineId?: string | null;
}

/** Formatea "08:30:00" o "08:30" → "08:30" */
const formatTime = (raw: string): string => raw?.slice(0, 5) ?? raw;

export const ClassesList = ({ initialDisciplineId = null }: ClassesListProps) => {
  const { t } = useTranslation();

  // ── Datos ──────────────────────────────────────────────────────
  const [classes, setClasses]         = useState<ClassBlueprint[]>([]);
  const [tiers, setTiers]             = useState<Tier[]>([]);
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [instructors, setInstructors] = useState<User[]>([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState<string | null>(null);

  // ── Modal de detalle ───────────────────────────────────────────
  const [viewingClass, setViewingClass]                          = useState<ClassBlueprint | null>(null);
  const [detailOpened, { open: openDetail, close: closeDetail }] = useDisclosure(false);

  // ── Filtros ────────────────────────────────────────────────────
  const [filterDiscipline, setFilterDiscipline] = useState<string>(initialDisciplineId ?? '');
  const [filterDay, setFilterDay]               = useState<string>('');
  const [filterDuration, setFilterDuration]     = useState<string>('');
  const [filterTier, setFilterTier]             = useState<string>('');

  /** Buckets de duración cuyas etiquetas vienen del i18n */
  const DURATION_BUCKETS = useMemo(() => [
    { label: t('classes.duration.lt45'),    key: 'lt45',    min: 0,  max: 44 },
    { label: t('classes.duration.45to60'),  key: '45to60',  min: 45, max: 60 },
    { label: t('classes.duration.60to90'),  key: '60to90',  min: 61, max: 90 },
    { label: t('classes.duration.gt90'),    key: 'gt90',    min: 91, max: Infinity },
  ], [t]);

  /** Días de la semana cuyas etiquetas vienen del i18n */
  const DAYS_OF_WEEK = useMemo(() => [
    { value: 'MON', label: t('classes.days.MON') },
    { value: 'TUE', label: t('classes.days.TUE') },
    { value: 'WED', label: t('classes.days.WED') },
    { value: 'THU', label: t('classes.days.THU') },
    { value: 'FRI', label: t('classes.days.FRI') },
    { value: 'SAT', label: t('classes.days.SAT') },
    { value: 'SUN', label: t('classes.days.SUN') },
  ], [t]);

  const hasFilters = filterDiscipline || filterDay || filterDuration || filterTier;

  // ── Carga inicial ──────────────────────────────────────────────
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

  // Sync si cambia el prop después del montaje
  useEffect(() => {
    if (initialDisciplineId !== null) setFilterDiscipline(initialDisciplineId);
  }, [initialDisciplineId]);

  // ── Filtrado memoizado ─────────────────────────────────────────
  const filteredClasses = useMemo(() => {
    return classes.filter(c => {
      if (filterDiscipline && c.disciplineId !== filterDiscipline) return false;
      if (filterTier && c.minMembershipTierId !== filterTier) return false;

      if (filterDay) {
        const days = c.recurrence?.daysOfWeek ?? [];
        if (!days.includes(filterDay)) return false;
      }

      if (filterDuration) {
        const bucket = DURATION_BUCKETS.find(b => b.label === filterDuration);
        if (bucket) {
          const dur = parseInt(c.recurrence?.duration ?? '0', 10);
          if (dur < bucket.min || dur > bucket.max) return false;
        }
      }

      return true;
    });
  }, [classes, filterDiscipline, filterDay, filterDuration, filterTier, DURATION_BUCKETS]);

  // ── Handlers ───────────────────────────────────────────────────
  const handleOpenDetail = (c: ClassBlueprint) => {
    setViewingClass(c);
    openDetail();
  };

  const handleCloseDetail = () => {
    closeDetail();
    setViewingClass(null);
  };

  const clearFilters = () => {
    setFilterDiscipline('');
    setFilterDay('');
    setFilterDuration('');
    setFilterTier('');
  };

  // ── Renders condicionales ──────────────────────────────────────
  if (loading) return <div className="text-center p-8 text-gray-400">{t('classes.loading')}</div>;
  if (error)   return <div className="text-red-400">{error}</div>;

  return (
    <>
      {/* ── Barra de filtros ───────────────────────────────────── */}
      <div className="flex flex-wrap gap-3 mb-6 items-center">

        {/* Disciplina */}
        <select
          value={filterDiscipline}
          onChange={e => setFilterDiscipline(e.target.value)}
          className="filter-select"
        >
          <option value="">{t('classes.filter.allDisciplines')}</option>
          {disciplines.map(d => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>

        {/* Día */}
        <select
          value={filterDay}
          onChange={e => setFilterDay(e.target.value)}
          className="filter-select"
        >
          <option value="">{t('classes.filter.anyDay')}</option>
          {DAYS_OF_WEEK.map(d => (
            <option key={d.value} value={d.value}>{d.label}</option>
          ))}
        </select>

        {/* Duración */}
        <select
          value={filterDuration}
          onChange={e => setFilterDuration(e.target.value)}
          className="filter-select"
        >
          <option value="">{t('classes.filter.anyDuration')}</option>
          {DURATION_BUCKETS.map(b => (
            <option key={b.key} value={b.label}>{b.label}</option>
          ))}
        </select>

        {/* Tier */}
        <select
          value={filterTier}
          onChange={e => setFilterTier(e.target.value)}
          className="filter-select"
        >
          <option value="">{t('classes.filter.anyTier')}</option>
          {tiers.map(tier => (
            <option key={tier.id} value={tier.id}>{tier.name}</option>
          ))}
        </select>

        {/* Limpiar filtros */}
        {hasFilters && (
          <button
            onClick={clearFilters}
            className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-white transition-colors px-3 py-2 rounded-sm bg-[#121212] hover:bg-[#1a1a1a] border border-[#d21919]"
          >
            <X size={12} />
            {t('classes.filter.clear')}
          </button>
        )}

        {/* Contador */}
        <span className="ml-auto text-xs text-gray-500">
          {t('classes.filter.count', { filtered: filteredClasses.length, total: classes.length })}
        </span>
      </div>

      {/* ── Grid de clases ─────────────────────────────────────── */}
      {filteredClasses.length === 0 ? (
        <div className="text-center py-16 text-gray-500 font-bold uppercase tracking-widest text-sm">
          <p>{t('classes.filter.noResults')}</p>
          {hasFilters && (
            <button onClick={clearFilters} className="mt-2 text-[#d21919] text-xs hover:underline uppercase tracking-widest font-black">
              {t('classes.filter.clearFilters')}
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClasses.map(c => (
            <div
              key={c.id}
              onClick={() => handleOpenDetail(c)}
              className="glass-card p-6 cursor-pointer hover:border-[#d21919] transition-all hover:shadow-[0_0_30px_rgba(210,25,25,0.1)]"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex flex-col gap-1">
                  <h2 className="text-xl font-black text-white m-0 uppercase tracking-tight">{c.title}</h2>
                  {c.disciplineId && (
                    <span className="text-[10px] text-[#d21919] uppercase tracking-widest font-bold opacity-70">
                      {disciplines.find(d => d.id === c.disciplineId)?.name}
                    </span>
                  )}
                </div>
                {c.minMembershipTierId && (
                  <span className="tag-badge">
                    {tiers.find(tier => tier.id === c.minMembershipTierId)?.name ?? t('classes.detail.minTier')}
                  </span>
                )}
              </div>
              <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mb-4 line-clamp-2">{c.notes}</p>

              <div className="flex flex-col gap-2 bg-[#0a0a0a] p-4 rounded-sm border border-[#3f1010]">
                {c.recurrence ? (
                  <>
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-300">
                      <Calendar size={14} className="text-[#d21919]" />
                      <span>
                        {c.recurrence.daysOfWeek
                          .map(d => t(`classes.days.${d}`, { defaultValue: d }))
                          .join(', ')}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-300">
                      <Clock size={14} className="text-[#d21919]" />
                      <span>
                        {formatTime(c.recurrence.startTime)}
                        <span className="text-gray-500 ml-1">
                          · {c.recurrence.duration} {t('admin.min')}
                        </span>
                      </span>
                    </div>
                  </>
                ) : (
                  <span className="text-sm font-bold uppercase tracking-widest text-gray-400">{t('classes.noSchedule')}</span>
                )}

                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest mt-2 text-gray-300">
                  <Users size={14} className="text-[#d21919]" />
                  <span>{t('classes.capacity')}: {c.capacity}</span>
                </div>

                <div className="flex items-center gap-1 mt-2 text-[#d21919]/50 text-[10px] font-bold uppercase tracking-widest">
                  <Eye size={10} />
                  <span>{t('classes.clickToDetail')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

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
