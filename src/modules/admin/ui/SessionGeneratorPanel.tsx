import { useState } from 'react';
import { AdminSessionService } from '../services/admin-session.service';
import { Wand2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export const SessionGeneratorPanel = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [startDate, setStartDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      await AdminSessionService.generate(startDate, endDate);
      setSuccess(true);
      setTimeout(() => navigate('/sessions'), 1500);
    } catch (err: any) {
      setError(err.message || 'Error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card max-w-[500px] p-6 w-full">
      <div className="flex items-center gap-2 mb-6">
        <Wand2 className="text-blue-500" />
        <h2 className="m-0 text-2xl text-white font-medium">{t('admin.genTitle')}</h2>
      </div>

      <p className="text-gray-400 mb-6 text-sm">
        {t('admin.genDesc')}
      </p>

      <form onSubmit={handleGenerate} className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label htmlFor="startDate" className="block text-sm font-medium text-gray-300 mb-1.5">{t('admin.fromDate')}</label>
            <input
              type="date"
              id="startDate"
              className="input-premium"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
          </div>
          <div className="flex-1">
            <label htmlFor="endDate" className="block text-sm font-medium text-gray-300 mb-1.5">{t('admin.toDate')}</label>
            <input
              type="date"
              id="endDate"
              className="input-premium"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
            />
          </div>
        </div>

        {error && <div className="text-red-400 text-sm mt-2">{error}</div>}
        {success && <div className="text-emerald-400 text-sm mt-2">{t('admin.success')}</div>}

        <button
          type="submit"
          className="btn-premium flex justify-center items-center gap-2 mt-2"
          disabled={loading || success}
        >
          {loading ? t('admin.btnLoading') : t('admin.btnCreate')}
        </button>
      </form>
    </div>
  );
};
