import { useState, useEffect } from 'react';
import { DisciplineService, type Discipline } from '../services/discipline.service';
import { Swords, Flame, PersonStanding, Activity } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { TierService, type Tier } from '../../tiers/services/tier.service';

const getIcon = (name: string) => {
  const lower = name.toLowerCase();
  if (lower.includes('jiu')) return <PersonStanding size={32} className="text-blue-500" />;
  if (lower.includes('thai')) return <Flame size={32} className="text-blue-500" />;
  if (lower.includes('karate') || lower.includes('taekwondo')) return <Swords size={32} className="text-blue-500" />;
  return <Activity size={32} className="text-blue-500" />;
};

export const DisciplinesList = () => {
  const { t } = useTranslation();
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [disciplinesData, tiersData] = await Promise.all([
          DisciplineService.getAll(),
          TierService.getAll()
        ]);
        setDisciplines(disciplinesData);
        setTiers(tiersData);
      } catch (err: any) {
        setError(err.message || 'Error');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="text-center p-8 text-gray-400">{t('disciplines.loading')}</div>;
  if (error) return <div className="text-red-400 p-8">{error}</div>;

  if (disciplines.length === 0) {
    return <div className="text-gray-400">{t('disciplines.empty')}</div>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {disciplines.map(d => (
        <div key={d.id} className="glass-card p-6 flex flex-col gap-2">
          <div className="mb-4">{getIcon(d.name)}</div>
          <div className="flex flex-col">
            <h2 className="text-xl font-medium text-white m-0">{d.name}</h2>
            {d.tierId && (
              <span className="text-[10px] text-blue-400 uppercase tracking-widest font-bold mt-1 opacity-80">
                {tiers.find(t => t.id === d.tierId)?.name || 'Nivel'}
              </span>
            )}
          </div>
          <p className="text-gray-400 text-sm mt-2">{d.description}</p>
        </div>
      ))}
    </div>
  );
};
