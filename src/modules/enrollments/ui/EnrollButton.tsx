import { useState } from 'react';
import { EnrollmentService } from '../services/enrollment.service';
import { useTranslation } from 'react-i18next';

interface EnrollButtonProps {
  sessionId: string;
  isFull: boolean;
  onEnrollSuccess: () => void;
}

export const EnrollButton = ({ sessionId, isFull, onEnrollSuccess }: EnrollButtonProps) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEnroll = async () => {
    setLoading(true);
    setError(null);
    try {
      await EnrollmentService.enroll(sessionId);
      onEnrollSuccess();
    } catch (err: any) {
      setError(err.message || 'Error');
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <button 
        className={isFull 
          ? "px-4 py-2 text-sm font-bold bg-white/10 text-gray-400 rounded-xl cursor-not-allowed" 
          : "btn-premium px-4 py-2 text-sm"}
        onClick={handleEnroll}
        disabled={loading || isFull}
      >
        {loading ? t('session.enrollBtnLoading') : isFull ? t('session.enrollBtnFull') : t('session.enrollBtnJoin')}
      </button>
      {error && <span className="text-red-400 text-xs m-0">{error}</span>}
    </div>
  );
};
