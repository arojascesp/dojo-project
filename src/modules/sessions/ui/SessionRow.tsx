import { useState } from 'react';
import { Clock, Users, XCircle, RotateCcw } from 'lucide-react';
import { EnrollButton } from '../../enrollments/ui/EnrollButton';
import { type GeneratedSession } from './SessionsCalendar';

export interface ClassMappedData {
  id: string;
  title: string;
  capacity: number;
  tierName: string;
}

interface SessionRowProps {
  session: GeneratedSession;
  classData?: ClassMappedData;
  index?: number;
  isAdmin?: boolean;
  onCancelSession?: (sessionId: string) => void;
}

export const SessionRow = ({
  session,
  classData,
  index = 0,
  isAdmin = false,
  onCancelSession,
}: SessionRowProps) => {
  const [localCapacity, setLocalCapacity] = useState(session.currentCapacity);

  const isCanceled = session.status === 'CANCELED';
  const className = classData?.title || 'Cargando clase...';
  const totalCapacity = classData?.capacity || 0;
  const isFull = localCapacity >= totalCapacity && totalCapacity > 0;

  const timeString = new Intl.DateTimeFormat('default', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(session.startTime));

  return (
    <div
      className={`flex items-start gap-4 py-4 border-b border-[#3f1010] last:border-b-0 transition-opacity duration-300 ${
        isCanceled ? 'opacity-50' : ''
      }`}
    >
      {/* Red / Gray Number Box */}
      <div
        className={`min-w-[32px] h-[40px] flex items-center justify-center text-white font-black text-xl rounded-sm shrink-0 transition-colors duration-300 ${
          isCanceled ? 'bg-gray-700' : 'bg-[#d21919]'
        }`}
      >
        {index + 1}
      </div>

      <div className="flex-1 flex flex-col justify-center">
        {/* Time + Tier */}
        <div className="flex items-center gap-2 mb-1">
          <span className="text-gray-400 text-[10px] md:text-xs font-bold tracking-widest uppercase flex items-center gap-1">
            <Clock size={12} className={isCanceled ? 'text-gray-500' : 'text-[#d21919]'} aria-hidden="true" />
            <span className={isCanceled ? 'line-through text-gray-600' : ''}>{timeString}</span>
            {classData && (
              <span className="ml-1 text-gray-500">| {classData.tierName}</span>
            )}
            {session.isCyclic && !isCanceled && (
              <span className="ml-1 text-[9px] bg-[#d21919]/15 text-[#d21919] px-1.5 py-0.5 rounded-sm border border-[#d21919]/20 font-bold uppercase tracking-widest">
                Semanal
              </span>
            )}
          </span>
        </div>

        {/* Title + Capacity + Actions */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-2">
          <div className="pr-2">
            <h3
              className={`m-0 text-base md:text-lg font-black uppercase tracking-wide leading-tight transition-colors duration-300 ${
                isCanceled ? 'line-through text-gray-600' : 'text-white'
              }`}
            >
              {className}
            </h3>

            {isCanceled && (
              <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#d21919] bg-[#d21919]/10 border border-[#d21919]/20 px-2 py-0.5 rounded-sm">
                <XCircle size={10} aria-hidden="true" /> Clase cancelada
              </span>
            )}

            {classData && !isCanceled && (
              <div className="mt-1 flex items-center gap-2">
                <span
                  className={`text-[10px] md:text-xs font-bold uppercase tracking-wider ${
                    isFull ? 'text-[#d21919]' : 'text-gray-400'
                  }`}
                >
                  <Users size={12} className="inline mr-1" aria-hidden="true" />
                  {localCapacity} / {totalCapacity} {isFull ? 'LLENO' : 'DISPONIBLES'}
                </span>
              </div>
            )}
          </div>

          {/* Right-side actions */}
          <div className="shrink-0 mt-2 md:mt-0 self-start md:self-center flex items-center gap-2">
            {/* Cancelar — solo para ADMIN y si no está ya cancelada */}
            {isAdmin && !isCanceled && (
              <button
                onClick={() => onCancelSession?.(session.id)}
                title="Cancelar clase"
                aria-label="Cancelar esta clase"
                className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-[#d21919] hover:bg-[#d21919]/10 px-3 py-2 rounded-sm border border-[#3f1010] hover:border-[#d21919]/30 transition-all duration-200 focus:outline-none focus-visible:ring focus-visible:ring-[#d21919]"
              >
                <XCircle size={12} aria-hidden="true" />
                Cancelar
              </button>
            )}

            {/* Restaurar — botón de undo para ADMIN */}
            {isAdmin && isCanceled && (
              <button
                onClick={() => {/* placeholder para futura restauración */}}
                title="Restaurar clase (no implementado)"
                aria-label="Restaurar clase (solo visual)"
                disabled
                className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-gray-600 px-3 py-2 rounded-sm border border-[#3f1010] opacity-50 cursor-not-allowed"
              >
                <RotateCcw size={12} aria-hidden="true" />
                Cancelada
              </button>
            )}

            {/* Botón de inscripción — oculto si está cancelada */}
            {!isCanceled && (
              <EnrollButton
                sessionId={session.id}
                isFull={isFull}
                onEnrollSuccess={() => setLocalCapacity(prev => prev + 1)}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
