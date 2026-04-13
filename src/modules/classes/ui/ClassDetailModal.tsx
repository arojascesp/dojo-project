import { Modal } from '@mantine/core';
import { Eye, Edit, Users, Zap, MapPin, Calendar, Clock } from 'lucide-react';
import type { ClassBlueprint } from '../services/class.service';
import type { Tier } from '../../tiers/services/tier.service';
import type { Discipline } from '../../disciplines/services/discipline.service';
import type { User } from '../../auth/application/AuthContext';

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

const DAYS_LABEL: Record<string, string> = {
  MON: 'Lun', TUE: 'Mar', WED: 'Mié',
  THU: 'Jue', FRI: 'Vie', SAT: 'Sáb', SUN: 'Dom',
};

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
    className={`flex flex-col gap-1 bg-white/[0.03] rounded-xl p-3 border border-white/[0.05]${
      colSpan ? ' col-span-2' : ''
    }`}
  >
    <span className="text-[10px] text-blue-400 uppercase tracking-wider font-bold flex items-center gap-1">
      {icon}
      {label}
    </span>
    <span className="text-white text-sm font-medium">{value}</span>
  </div>
);

export const ClassDetailModal = ({
  classBlueprint,
  opened,
  onClose,
  tiers = [],
  disciplines = [],
  instructors = [],
  onEdit,
}: ClassDetailModalProps) => {
  const handleEdit = () => {
    onClose();
    if (classBlueprint) onEdit?.(classBlueprint);
  };

  const resolvedInstructor =
    instructors.find((i) => i.id === classBlueprint?.instructorId)?.name ?? 'Sin asignar';
  const resolvedDiscipline =
    disciplines.find((d) => d.id === classBlueprint?.disciplineId)?.name ?? 'Sin asignar';
  const resolvedTier =
    tiers.find((t) => t.id === classBlueprint?.minMembershipTierId)?.name ?? 'Público';

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <Eye size={18} className="text-blue-400" />
          <span className="text-white font-medium text-lg">{classBlueprint?.title}</span>
          {classBlueprint && !classBlueprint.isActive && (
            <span className="text-[9px] uppercase font-bold tracking-wider bg-red-500/20 text-red-500 px-2 py-0.5 rounded-full border border-red-500/20">
              Inactiva
            </span>
          )}
        </div>
      }
      size="lg"
      centered
      overlayProps={{ backgroundOpacity: 0.55, blur: 3, color: '#000' }}
      styles={{
        content: {
          backgroundColor: '#0f172a',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '24px',
        },
        header: {
          backgroundColor: 'transparent',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          paddingBottom: '12px',
        },
      }}
    >
      {classBlueprint && (
        <div className="flex flex-col gap-5 pt-2">

          {/* ── Notas / Descripción ── */}
          {classBlueprint.notes && (
            <div className="bg-white/[0.03] rounded-xl p-4 border border-white/[0.05]">
              <p className="text-gray-300 text-sm leading-relaxed m-0">{classBlueprint.notes}</p>
            </div>
          )}

          {/* ── Grid de datos principales ── */}
          <div className="grid grid-cols-2 gap-3">
            {instructors.length > 0 && (
              <DetailCell label="Instructor" value={resolvedInstructor} />
            )}
            {disciplines.length > 0 && (
              <DetailCell label="Disciplina" value={resolvedDiscipline} />
            )}
            <DetailCell
              icon={<Users size={10} />}
              label="Capacidad"
              value={`${classBlueprint.capacity} personas`}
            />
            <DetailCell
              icon={<Zap size={10} />}
              label="Nivel mínimo"
              value={resolvedTier}
            />
            {classBlueprint.location && (
              <DetailCell
                icon={<MapPin size={10} />}
                label="Ubicación"
                value={classBlueprint.location}
                colSpan
              />
            )}
          </div>

          {/* ── Bloque de recurrencia ── */}
          {classBlueprint.recurrence && (
            <div className="bg-blue-500/[0.06] rounded-xl p-4 border border-blue-500/20 flex flex-col gap-3">
              <span className="text-[10px] text-blue-400 uppercase tracking-wider font-bold flex items-center gap-1.5">
                <Calendar size={11} /> Recurrencia semanal
              </span>

              {/* Días de la semana */}
              <div className="flex flex-wrap gap-1.5">
                {classBlueprint.recurrence.daysOfWeek.map((d) => (
                  <span
                    key={d}
                    className="text-xs font-bold bg-blue-500/20 text-blue-300 px-2.5 py-1 rounded-full border border-blue-500/30"
                    title={DAYS_LABEL[d] ?? d}
                  >
                    {DAYS_LABEL[d] ?? d}
                  </span>
                ))}
              </div>

              {/* Horario y duración */}
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <div className="flex items-center gap-1.5">
                  <Clock size={14} className="text-blue-400" />
                  <span className="font-mono text-blue-200">
                    {classBlueprint.recurrence.startTime}
                  </span>
                </div>
                <span className="text-blue-500/40">·</span>
                <span className="text-gray-400">
                  {classBlueprint.recurrence.durationMinutes} min
                </span>
                {classBlueprint.recurrence.startDate && (
                  <>
                    <span className="text-blue-500/40">·</span>
                    <span className="text-gray-500 text-xs">
                      desde{' '}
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
          <div className="flex items-center justify-between pt-4 border-t border-white/[0.05]">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
            >
              Cerrar
            </button>
            {onEdit && (
              <button
                onClick={handleEdit}
                className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-medium shadow-[0_0_20px_rgba(37,99,235,0.3)] transition-all"
              >
                <Edit size={14} /> Editar clase
              </button>
            )}
          </div>

        </div>
      )}
    </Modal>
  );
};
