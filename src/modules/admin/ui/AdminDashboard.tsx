import { SessionGeneratorPanel } from './SessionGeneratorPanel';
import { ShieldAlert, Mountain, Users, ArrowRight, Crown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

export const AdminDashboard = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="flex flex-col flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full group">
      <div className="text-left mb-8 flex items-center gap-4">
        <ShieldAlert size={40} className="text-red-500" />
        <div>
          <h1 className="m-0 text-3xl md:text-4xl text-white font-medium mb-1">{t('admin.title')}</h1>
          <p className="text-gray-400">{t('admin.subtitle')}</p>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-xl text-white mb-4 flex items-center gap-2">
          {t('admin.tools') || 'Herramientas del Dojo'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            onClick={() => navigate('/admin/disciplines')}
            className="glass-card p-6 cursor-pointer hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:border-blue-500/30 transition-all duration-300 group/card relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-0 -translate-x-4 group-hover/card:opacity-100 group-hover/card:translate-x-0 transition-all duration-300">
              <ArrowRight className="text-blue-400" size={20} />
            </div>
            <Mountain size={32} className="text-blue-500 mb-4" />
            <h3 className="text-xl text-white font-medium mb-2">{t('disciplines.title')}</h3>
            <p className="text-sm text-gray-400">{t('admin.disciplinesDesc')}</p>
          </div>

          <div
            onClick={() => navigate('/admin/classes')}
            className="glass-card p-6 cursor-pointer hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:border-emerald-500/30 transition-all duration-300 group/card relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-0 -translate-x-4 group-hover/card:opacity-100 group-hover/card:translate-x-0 transition-all duration-300">
              <ArrowRight className="text-emerald-400" size={20} />
            </div>
            <Users size={32} className="text-emerald-500 mb-4" />
            <h3 className="text-xl text-white font-medium mb-2">{t('classes.title')}</h3>
            <p className="text-sm text-gray-400">{t('admin.classesDesc')}</p>
          </div>
          
          <div
            onClick={() => navigate('/admin/tiers')}
            className="glass-card p-6 cursor-pointer hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(245,158,11,0.12)] hover:border-amber-500/30 transition-all duration-300 group/card relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-0 -translate-x-4 group-hover/card:opacity-100 group-hover/card:translate-x-0 transition-all duration-300">
              <ArrowRight className="text-amber-400" size={20} />
            </div>
            <Crown size={32} className="text-amber-500 mb-4" />
            <h3 className="text-xl text-white font-medium mb-2">{t('tiers.managerTitle')}</h3>
            <p className="text-sm text-gray-400">{t('admin.tiersDesc')}</p>
          </div>
        </div>
      </div>

      <div className="flex gap-8 flex-wrap items-start">
        <SessionGeneratorPanel />
      </div>
    </div>
  );
};
