import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DisciplinesList } from '../../disciplines/ui/DisciplinesList';
import { ClassesList } from '../../classes/ui/ClassesList';
import { TiersList } from '../../tiers/ui/TiersList';

type Tab = 'disciplines' | 'classes' | 'tiers';

export const DashboardLayout = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<Tab>('disciplines');

  return (
    <div className="flex flex-col flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
      <div className="text-left mb-8">
        <h1 className="text-3xl md:text-4xl text-white font-medium mb-2">{t('dashboard.title')}</h1>
        <p className="text-gray-400">{t('dashboard.subtitle')}</p>
      </div>

      <div className="flex gap-4 mb-8 border-b border-white/10 pb-4 overflow-x-auto">
        <button 
          className={`px-4 py-2 font-medium rounded-xl transition-all whitespace-nowrap focus:outline-none ${activeTab === 'disciplines' ? 'text-blue-400 bg-blue-500/10 shadow-[inset_0_-2px_0_#3B82F6]' : 'text-gray-400 hover:bg-white/5 bg-transparent border-none cursor-pointer'}`}
          onClick={() => setActiveTab('disciplines')}
        >
          {t('dashboard.tabDisciplines')}
        </button>
        <button 
          className={`px-4 py-2 font-medium rounded-xl transition-all whitespace-nowrap focus:outline-none ${activeTab === 'classes' ? 'text-blue-400 bg-blue-500/10 shadow-[inset_0_-2px_0_#3B82F6]' : 'text-gray-400 hover:bg-white/5 bg-transparent border-none cursor-pointer'}`}
          onClick={() => setActiveTab('classes')}
        >
          {t('dashboard.tabClasses')}
        </button>
        <button 
          className={`px-4 py-2 font-medium rounded-xl transition-all whitespace-nowrap focus:outline-none ${activeTab === 'tiers' ? 'text-blue-400 bg-blue-500/10 shadow-[inset_0_-2px_0_#3B82F6]' : 'text-gray-400 hover:bg-white/5 bg-transparent border-none cursor-pointer'}`}
          onClick={() => setActiveTab('tiers')}
        >
          {t('dashboard.tabTiers')}
        </button>
      </div>

      <div>
        {activeTab === 'disciplines' && <DisciplinesList />}
        {activeTab === 'classes' && <ClassesList />}
        {activeTab === 'tiers' && <TiersList />}
      </div>
    </div>
  );
};
