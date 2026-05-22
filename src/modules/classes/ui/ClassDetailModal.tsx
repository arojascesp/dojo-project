import { Modal } from '@mantine/core';
import { Eye, Edit, Users, Zap, MapPin, Calendar, Clock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ClassBlueprint } from '../services/class.service';
import type { Tier } from '../../tiers/services/tier.service';
import type { Discipline } from '../../disciplines/services/discipline.service';
import type { User } from '../../auth/application/AuthContext';
import { useEffect } from 'react';

interface ClassDetailModalProps {
  /** La clase cuyo detalle se muestra. Pasar null oculta el modal. */
  classBlueprint: ClassBlueprint | null;
  opened: boolean;
  onClose: () => void;

  /** Datos de lookup para resolver IDs a nombres legibles. */
  tiers?: Tier[];
  disciplines?: Discipline[];
  instructors?: User[];

  /**
   * Si se provee, el modal muestra un botón "Editar clase".
   * Se invoca después de cerrar el modal de detalle.
   */
  onEdit?: (classBlueprint: ClassBlueprint) => void;
}

/** Celda de dato individual dentro del grid de detalles. */
const DetailCell = ({
  icon,
  label,
  value,
  colSpan = false,
}: {
  icon?: React.ReactNode;
  label: string;
  value: React.ReactNode;
  colSpan?: boolean;
}) => (
  <div
    className={`flex flex-col gap-1 bg-[#121212] rounded-sm p-3 border border-[#3f1010]${
      colSpan ? ' col-span-2' : ''
    }`}
  >
    <span className="text-[10px] text-[#d21919] uppercase tracking-wider font-bold flex items-center gap-1">
      {icon}
      {label}
    </span>
    <span className="text-white text-[10px] font-bold uppercase tracking-widest">{value}</span>
  </div>
);

/** Formatea "08:30:00" o "08:30" → "08:30" */
const formatTime = (raw: string): string => raw?.slice(0, 5) ?? raw;

export const ClassDetailModal = ({
  classBlueprint,
  opened,
  onClose,
  tiers = [],
  disciplines = [],
  instructors = [],
  onEdit,
}: ClassDetailModalProps) => {
  const { t } = useTranslation();

  const handleEdit = () => {
    onClose();
    if (classBlueprint) onEdit?.(classBlueprint);
  };

  const resolvedInstructor =
    instructors.find((i) => i.id === classBlueprint?.instructorId)?.name ?? t('classes.detail.unassigned');
  const resolvedDiscipline =
    disciplines.find((d) => d.id === classBlueprint?.disciplineId)?.name ?? t('classes.detail.unassigned');
  const resolvedTier =
    tiers.find((tier) => tier.id === classBlueprint?.minMembershipTierId)?.name ?? t('classes.detail.public');

	useEffect(() => {
		console.log(classBlueprint);
	}, [classBlueprint]);

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <Eye size={18} className="text-[#d21919]" />
          <span className="text-white font-black uppercase tracking-tight text-lg">{classBlueprint?.title}</span>
          {classBlueprint && !classBlueprint.isActive && (
            <span className="text-[9px] uppercase font-bold tracking-wider bg-red-500/20 text-red-500 px-2 py-0.5 rounded-sm border border-red-500/20">
              {t('classes.detail.inactive')}
            </span>
          )}
        </div>
      }
      size="lg"
      centered
      overlayProps={{ backgroundOpacity: 0.55, blur: 3, color: '#000' }}
      styles={{
        content: {
          backgroundColor: '#0a0a0a',
          border: '1px solid #3f1010',
          borderRadius: '2px',
        },
        header: {
          backgroundColor: 'transparent',
          borderBottom: '1px solid #3f1010',
          paddingBottom: '12px',
        },
      }}
    >
      {classBlueprint && (
        <div className="flex flex-col gap-5 pt-2">

          {/* ── Notas / Descripción ── */}
          {classBlueprint.notes && (
            <div className="bg-[#121212] rounded-sm p-4 border border-[#3f1010]">
              <p className="text-gray-300 text-[10px] font-bold uppercase tracking-widest leading-relaxed m-0">{classBlueprint.notes}</p>
            </div>
          )}

          {/* ── Grid de datos principales ── */}
          <div className="grid grid-cols-2 gap-3">
            {instructors.length > 0 && (
              <DetailCell label={t('classes.detail.instructor')} value={resolvedInstructor} />
            )}
            {disciplines.length > 0 && (
              <DetailCell label={t('classes.detail.discipline')} value={resolvedDiscipline} />
            )}
            <DetailCell
              icon={<Users size={10} />}
              label={t('classes.detail.capacity')}
              value={t('classes.detail.capacityValue', { count: classBlueprint.capacity })}
            />
            <DetailCell
              icon={<Zap size={10} />}
              label={t('classes.detail.minTier')}
              value={resolvedTier}
            />
            {classBlueprint.location && (
              <DetailCell
                icon={<MapPin size={10} />}
                label={t('classes.detail.location')}
                value={classBlueprint.location}
                colSpan
              />
            )}
          </div>

          {/* ── Bloque de recurrencia ── */}
          {classBlueprint.recurrence && (
            <div className="bg-[#121212] rounded-sm p-4 border border-[#3f1010] flex flex-col gap-3">
              <span className="text-[10px] text-[#d21919] uppercase tracking-wider font-bold flex items-center gap-1.5">
                <Calendar size={11} /> {t('classes.detail.recurrence')}
              </span>

              {/* Días de la semana */}
              <div className="flex flex-wrap gap-1.5">
                {classBlueprint.recurrence.daysOfWeek.map((d) => (
                  <span
                    key={d}
                    className="text-[10px] font-bold bg-[#d21919] text-white px-2.5 py-1 rounded-sm uppercase tracking-widest"
                    title={t(`classes.days.${d}`, { defaultValue: d })}
                  >
                    {t(`classes.days.${d}`, { defaultValue: d })}
                  </span>
                ))}
              </div>

              {/* Horario y duración */}
              <div className="flex flex-wrap items-center gap-3 text-[10px] font-bold uppercase tracking-widest">
                <div className="flex items-center gap-1.5">
                  <Clock size={14} className="text-[#d21919]" />
                  <span className="font-mono text-white">
                    {formatTime(classBlueprint.recurrence.startTime)}
                  </span>
                </div>
                <span className="text-[#d21919]/40">·</span>
                <span className="text-gray-400">
                  {classBlueprint.recurrence.duration} {t('admin.min')}
                </span>
                {classBlueprint.recurrence.startDate && (
                  <>
                    <span className="text-blue-500/40">·</span>
                    <span className="text-gray-500 text-xs">
                      {t('classes.detail.since')}{' '}
                      {new Date(classBlueprint.recurrence.startDate).toLocaleDateString(
                        'es-AR',
                        { day: '2-digit', month: 'short', year: 'numeric' },
                      )}
                    </span>
                  </>
                )}
              </div>
            </div>
          )}

          {/* ── Footer de acciones ── */}
          <div className="flex items-center justify-between pt-4 border-t border-[#3f1010]">
            <button
              onClick={onClose}
              className="px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-white transition-colors"
            >
              {t('classes.detail.close')}
            </button>
            {onEdit && (
              <button
                onClick={handleEdit}
                className="flex items-center gap-2 px-5 py-2 bg-[#d21919] hover:bg-[#a41a1a] text-white rounded-sm text-[10px] font-black uppercase tracking-widest transition-all"
              >
                <Edit size={14} /> {t('classes.detail.edit')}
              </button>
            )}
          </div>

        </div>
      )}
    </Modal>
  );
};
