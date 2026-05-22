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
        <ShieldAlert size={40} className="text-[#d21919]" />
        <div>
          <h1 className="m-0 text-3xl md:text-5xl text-black font-black uppercase tracking-tighter mb-1 leading-none">{t('admin.title')}</h1>
          <p className="text-gray-500 font-bold uppercase tracking-widest text-[10px] md:text-xs">{t('admin.subtitle')}</p>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-sm text-gray-400 border-b border-gray-300 pb-2 mb-4 flex items-center gap-2 uppercase tracking-widest font-bold">
          {t('admin.tools') || 'Herramientas del Dojo'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            onClick={() => navigate('/admin/disciplines')}
            className="glass-card p-6 cursor-pointer hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(210,25,25,0.12)] transition-all duration-300 group/card relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-0 -translate-x-4 group-hover/card:opacity-100 group-hover/card:translate-x-0 transition-all duration-300">
              <ArrowRight className="text-[#d21919]" size={20} />
            </div>
            <Mountain size={32} className="text-white mb-4" />
            <h3 className="text-xl text-white font-black uppercase tracking-tight mb-2">{t('disciplines.title')}</h3>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{t('admin.disciplinesDesc')}</p>
          </div>

          <div
            onClick={() => navigate('/admin/classes')}
            className="glass-card p-6 cursor-pointer hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(210,25,25,0.12)] transition-all duration-300 group/card relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-0 -translate-x-4 group-hover/card:opacity-100 group-hover/card:translate-x-0 transition-all duration-300">
              <ArrowRight className="text-[#d21919]" size={20} />
            </div>
            <Users size={32} className="text-white mb-4" />
            <h3 className="text-xl text-white font-black uppercase tracking-tight mb-2">{t('classes.title')}</h3>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{t('admin.classesDesc')}</p>
          </div>
          
          <div
            onClick={() => navigate('/admin/tiers')}
            className="glass-card p-6 cursor-pointer hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(210,25,25,0.12)] transition-all duration-300 group/card relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-0 -translate-x-4 group-hover/card:opacity-100 group-hover/card:translate-x-0 transition-all duration-300">
              <ArrowRight className="text-[#d21919]" size={20} />
            </div>
            <Crown size={32} className="text-white mb-4" />
            <h3 className="text-xl text-white font-black uppercase tracking-tight mb-2">{t('tiers.managerTitle')}</h3>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{t('admin.tiersDesc')}</p>
          </div>
        </div>
      </div>

      <div className="flex gap-8 flex-wrap items-start">
        <SessionGeneratorPanel />
      </div>
    </div>
  );
};
