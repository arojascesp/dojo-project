import { useState, useEffect } from 'react';
import { TierService, type Tier } from '../services/tier.service';
import { useAuth } from '../../auth/application/AuthContext';
import { CheckCircle2, Crown } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const TiersList = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTiers = async () => {
      try {
        const data = await TierService.getAll();
        setTiers(data);
      } catch (err: any) {
        setError(err.message || 'Error');
      } finally {
        setLoading(false);
      }
    };
    fetchTiers();
  }, []);

  if (loading) return <div className="text-center p-8 text-gray-400">{t('tiers.loading')}</div>;
  if (error) return <div className="text-red-400">{error}</div>;

  if (tiers.length === 0) {
    return <div className="text-gray-400">{t('tiers.empty')}</div>;
  }

  const sortedTiers = [...tiers].sort((a, b) => a.level - b.level);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {sortedTiers.map(tData => {
        const isCurrentTier = user?.membershipTierId === tData.id;
        const features = [
          `Access to Level ${tData.level} Classes`,
          tData.level > 1 ? 'Priority Booking' : 'Standard Booking',
          tData.level === 3 ? 'Private Mentoring' : 'Group Sessions',
        ];

        return (
          <div key={tData.id} className={`glass-card p-6 md:p-8 flex flex-col items-center flex-1 min-w-[280px] text-center border-t-4 border-t-[#d21919] relative ${isCurrentTier ? 'border-2 border-[#d21919] shadow-[#d21919]/20' : ''}`}>
            {isCurrentTier && (
              <div className="absolute -top-3.5 bg-[#d21919] text-white px-3 py-1 rounded-sm text-xs font-bold shadow-lg uppercase tracking-widest">
                {t('tiers.current')}
              </div>
            )}
            
            <div className="text-xs uppercase tracking-widest text-[#d21919] font-bold mb-2">Level {tData.level}</div>
            {tData.level === 3 ? <Crown className="text-[#d21919] mb-4" size={48} /> : null}
            <h2 className="text-2xl font-black text-white mb-2 uppercase tracking-tight">{tData.name}</h2>
            <p className="text-gray-400 text-sm font-bold uppercase tracking-widest mb-6 flex-1">{tData.description}</p>
            
            <ul className="list-none p-0 w-full border-t border-white/10 pt-6 mb-6 text-left">
              {features.map((f, i) => (
                <li key={i} className="flex items-center gap-2 mb-3 text-sm text-gray-300">
                  <CheckCircle2 size={16} className="text-emerald-400 flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>

            <button className="btn-premium w-full" disabled={isCurrentTier}>
              {isCurrentTier ? t('tiers.btnActive') : t('tiers.btnSelect')}
            </button>
          </div>
        );
      })}
    </div>
  );
};
