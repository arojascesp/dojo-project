import { useState } from 'react';
import { Clock, Users } from 'lucide-react';
import { EnrollButton } from '../../enrollments/ui/EnrollButton';

import { type SessionData } from '../services/session.service';


export interface ClassMappedData {
  id: string;
  name: string;
  totalCapacity: number;
  minMembershipLevel: number;
}

interface SessionRowProps {
  session: SessionData;
  classData?: ClassMappedData;
}

export const SessionRow = ({ session, classData }: SessionRowProps) => {
  const [localCapacity, setLocalCapacity] = useState(session.currentCapacity);
  
  const className = classData?.name || 'Loading Class...';
  const totalCapacity = classData?.totalCapacity || 0;
  const isFull = localCapacity >= totalCapacity && totalCapacity > 0;

  const timeString = new Intl.DateTimeFormat('default', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).format(new Date(session.startTime));

  return (
    <div className="glass-card p-4 md:px-6 md:py-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2">
      <div className="flex items-center gap-4 md:gap-6 w-full md:w-auto">
        <div className="flex flex-col items-center border-r border-white/10 pr-4 md:pr-6">
          <Clock size={16} className="text-blue-500 mb-1" />
          <span className="text-lg font-bold text-gray-200 w-[50px] text-center">{timeString}</span>
        </div>
        
        <div>
          <h3 className="m-0 mb-1 text-lg text-white font-medium">{className}</h3>
          {classData && (
            <div className="flex gap-2">
              <span className="tag-badge">Lvl {classData.minMembershipLevel}</span>
              <span className={`tag-badge ${isFull ? 'bg-red-500/20 text-red-100' : 'bg-black/20 text-gray-300'}`}>
                <Users size={12} className="mr-1" />
                {localCapacity} / {totalCapacity}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="w-full md:w-auto mt-2 md:mt-0 self-end md:self-auto">
        <EnrollButton 
          sessionId={session.id} 
          isFull={isFull} 
          onEnrollSuccess={() => setLocalCapacity(prev => prev + 1)}
        />
      </div>
    </div>
  );
};
