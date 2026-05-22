import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DisciplinesList } from '../../disciplines/ui/DisciplinesList';
import { ClassesList } from '../../classes/ui/ClassesList';
import { TiersList } from '../../tiers/ui/TiersList';

type Tab = 'disciplines' | 'classes' | 'tiers';

export const DashboardLayout = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<Tab>('disciplines');
  /** ID de disciplina para pre-filtrar ClassesList al navegar desde DisciplinesList */
  const [disciplineFilter, setDisciplineFilter] = useState<string | null>(null);

  const navigateToClassesWithDiscipline = (disciplineId: string) => {
    setDisciplineFilter(disciplineId);
    setActiveTab('classes');
  };

  const handleTabChange = (tab: Tab) => {
    // Si cambia a otra pestaña manualmente, limpiar el filtro pre-seleccionado
    if (tab !== 'classes') setDisciplineFilter(null);
    setActiveTab(tab);
  };

  return (
    <div className="flex flex-col flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
      <div className="text-left mb-6">
        <h1 className="text-3xl md:text-5xl text-black font-black uppercase tracking-tighter mb-2 leading-none">{t('dashboard.title')}</h1>
        <p className="text-gray-500 font-bold uppercase tracking-widest text-[10px] md:text-xs">{t('dashboard.subtitle')}</p>
      </div>

      <div className="bg-[#e5e7eb] -mx-4 md:-mx-8 px-4 md:px-8 py-2 mb-8 flex gap-6 md:gap-8 overflow-x-auto border-b border-gray-300">
        <button 
          className={`flex flex-col items-center justify-center p-2 min-w-[60px] transition-all cursor-pointer border-none bg-transparent ${activeTab === 'disciplines' ? 'text-black font-black uppercase tracking-widest' : 'text-gray-500 hover:text-gray-800 font-bold uppercase tracking-widest'}`}
          onClick={() => handleTabChange('disciplines')}
        >
          {t('dashboard.tabDisciplines')}
        </button>
        <button 
          className={`flex flex-col items-center justify-center p-2 min-w-[60px] transition-all cursor-pointer border-none bg-transparent ${activeTab === 'classes' ? 'text-black font-black uppercase tracking-widest' : 'text-gray-500 hover:text-gray-800 font-bold uppercase tracking-widest'}`}
          onClick={() => handleTabChange('classes')}
        >
          {t('dashboard.tabClasses')}
        </button>
        <button 
          className={`flex flex-col items-center justify-center p-2 min-w-[60px] transition-all cursor-pointer border-none bg-transparent ${activeTab === 'tiers' ? 'text-black font-black uppercase tracking-widest' : 'text-gray-500 hover:text-gray-800 font-bold uppercase tracking-widest'}`}
          onClick={() => handleTabChange('tiers')}
        >
          {t('dashboard.tabTiers')}
        </button>
      </div>

      <div>
        {activeTab === 'disciplines' && (
          <DisciplinesList onDisciplineClick={navigateToClassesWithDiscipline} />
        )}
        {activeTab === 'classes' && (
          <ClassesList initialDisciplineId={disciplineFilter} />
        )}
        {activeTab === 'tiers' && <TiersList />}
      </div>
    </div>
  );
};
