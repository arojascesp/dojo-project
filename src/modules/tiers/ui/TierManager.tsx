import { useState, useEffect } from 'react';
import { TierService, type Tier } from '../services/tier.service';
import { useTranslation } from 'react-i18next';
import { Edit, Trash2, Plus, ArrowLeft, Crown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Modal, Combobox, InputBase, useCombobox } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';

export const TierManager = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [opened, { open, close }] = useDisclosure(false);
  
  const levelCombobox = useCombobox({
    onDropdownClose: () => levelCombobox.resetSelectedOption(),
  });

  const levels = Array.from({ length: 10 }, (_, i) => (i + 1).toString());

  // Form state
  const [formData, setFormData] = useState({ 
    name: '', 
    level: 1, 
    description: '' 
  });

  const fetchTiers = async () => {
    try {
      setLoading(true);
      const data = await TierService.getAll();
      setTiers(data);
    } catch (err: any) {
      setError(err.message || 'Error loading tiers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTiers();
  }, []);

  const handleEdit = (tier: Tier) => {
    setEditingId(tier.id);
    setFormData({ 
      name: tier.name, 
      level: tier.level, 
      description: tier.description || '' 
    });
    open();
  };

  const handleCreateNew = () => {
    setEditingId('new');
    setFormData({ 
      name: '', 
      level: 1, 
      description: '' 
    });
    open();
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({ name: '', level: 1, description: '' });
    close();
  };

  const handleSave = async (id: string) => {
    try {
      if (id === 'new') {
        await TierService.create(formData);
      } else {
        await TierService.update(id, formData);
      }
      setEditingId(null);
      close();
      await fetchTiers();
    } catch (err: any) {
      setError(err.message || 'Error saving tier');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(t('admin.confirmDelete') || '¿Estás seguro de eliminar este nivel?')) return;
    try {
      await TierService.delete(id);
      await fetchTiers();
    } catch (err: any) {
      setError(err.message || 'Error deleting tier');
    }
  };

  return (
    <>
      <div className="flex flex-col gap-6 max-w-6xl w-full mx-auto pb-12">
        <button 
          onClick={() => navigate('/admin')}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors self-start pb-2"
        >
          <ArrowLeft size={20} />
          {t('admin.back') || 'Volver al panel'}
        </button>

        <div className="glass-card p-6 flex flex-col gap-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl text-white font-medium m-0 flex items-center gap-2">
                <Crown className="text-amber-400" size={28} />
                {t('tiers.managerTitle') || 'Gestión de Niveles'}
              </h2>
              <p className="text-gray-400 text-sm mt-1">{t('admin.tiersDesc')}</p>
            </div>
          </div>

          {error && <div className="text-red-400 text-sm bg-red-400/10 p-3 rounded-xl border border-red-400/20">{error}</div>}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              <div className="text-gray-400 p-8 text-center col-span-full italic">Cargando niveles de la montaña...</div>
            ) : (
              <>
                <button 
                  onClick={handleCreateNew}
                  className="bg-amber-500/5 hover:bg-amber-500/10 border border-dashed border-amber-500/30 p-8 rounded-2xl flex flex-col items-center justify-center gap-4 transition-all group min-h-[220px]"
                >
                  <div className="w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-400 group-hover:scale-110 group-hover:bg-amber-500/20 transition-all shadow-[0_0_20px_rgba(245,158,11,0.1)]">
                    <Plus size={32} />
                  </div>
                  <span className="text-amber-400 font-medium">{t('admin.addTier') || 'Agregar Nuevo Nivel'}</span>
                </button>

                {tiers
                  .sort((a, b) => a.level - b.level)
                  .map(tier => (
                  <div key={tier.id} className="bg-black/40 p-8 rounded-2xl flex flex-col justify-between gap-6 border border-white/[0.05] hover:border-amber-500/30 transition-all hover:bg-amber-500/[0.03] hover:shadow-[0_0_40px_rgba(245,158,11,0.1)] group relative overflow-hidden">
                    {tier.level >= 3 && (
                      <div className="absolute -right-8 -top-8 w-24 h-24 bg-amber-500/10 blur-2xl rounded-full" />
                    )}
                    
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-[10px] uppercase tracking-[0.2em] text-amber-500 font-bold bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
                           {t('admin.levelPlaceholder')} {tier.level}
                        </span>
                        {tier.level >= 3 && <Crown size={20} className="text-amber-400" />}
                      </div>
                      
                      <h3 className="text-white text-2xl m-0 font-bold tracking-tight">
                        {tier.name}
                      </h3>
                      <p className="text-gray-400 text-sm mt-4 line-clamp-3 leading-relaxed min-h-[60px]">
                        {tier.description || 'Sin descripción configurada.'}
                      </p>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-6 border-t border-white/[0.05]">
                      <button onClick={() => handleEdit(tier)} className="p-3 text-amber-400 hover:bg-amber-400/15 rounded-xl transition-all hover:scale-110">
                        <Edit size={18} />
                      </button>
                      <button onClick={() => handleDelete(tier.id)} className="p-3 text-red-400 hover:bg-red-400/15 rounded-xl transition-all hover:scale-110">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>

      <Modal 
        opened={opened} 
        onClose={close}
        title={<span className="text-white font-black uppercase tracking-tight text-lg">{editingId === 'new' ? t('admin.newTierTitle') : t('admin.editTierTitle')}</span>}
        size="lg"
        centered
        overlayProps={{
          backgroundOpacity: 0.6,
          blur: 10,
          color: '#000'
        }}
        styles={{
          content: { backgroundColor: '#0a0a0a', border: '1px solid #3f1010', borderRadius: '2px', padding: '10px' },
          header: { backgroundColor: 'transparent', padding: '20px 20px 10px 20px' },
          body: { padding: '20px' }
        }}
      >
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1 col-span-1">
              <label className="text-[10px] text-[#d21919] pl-1 mb-1 block uppercase tracking-wider font-bold">{t('admin.tierNameLabel')}</label>
              <input
                type="text"
                className="input-premium py-3 px-4 text-sm rounded-sm"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder={t('admin.tierNamePlaceholder')}
                autoFocus
              />
            </div>

            <div className="flex flex-col gap-1 col-span-1">
              <label className="text-[10px] text-[#d21919] pl-1 mb-1 block uppercase tracking-wider font-bold">{t('admin.tierLevelLabel')}</label>
              <Combobox
                store={levelCombobox}
                onOptionSubmit={(val) => {
                  setFormData({ ...formData, level: parseInt(val) });
                  levelCombobox.closeDropdown();
                }}
              >
                <Combobox.Target>
                  <InputBase
                    component="button"
                    type="button"
                    pointer
                    rightSection={<Combobox.Chevron />}
                    onClick={() => levelCombobox.toggleDropdown()}
                    className="w-full"
                    styles={{ input: { backgroundColor: 'transparent', borderColor: '#3f1010', color: 'white', height: '46px', borderRadius: '2px' } }}
                  >
                    {formData.level ? `${t('admin.levelPlaceholder')} ${formData.level}` : <span className="text-gray-500">{t('admin.selectLevel')}</span>}
                  </InputBase>
                </Combobox.Target>
                <Combobox.Dropdown className="bg-[#121212] border-[#3f1010] shadow-2xl rounded-sm">
                  <Combobox.Options className="max-h-60 overflow-y-auto">
                    {levels.map((lvl) => (
                      <Combobox.Option key={lvl} value={lvl} className="hover:bg-white/5 text-white py-2 px-4 transition-colors font-bold uppercase tracking-widest text-[10px] data-[selected]:bg-[#d21919]">
                        {t('admin.levelPlaceholder')} {lvl}
                      </Combobox.Option>
                    ))}
                  </Combobox.Options>
                </Combobox.Dropdown>
              </Combobox>
            </div>

            <div className="flex flex-col gap-1 col-span-1 md:col-span-2">
              <label className="text-[10px] text-[#d21919] pl-1 mb-1 block uppercase tracking-wider font-bold">{t('admin.tierDescLabel')}</label>
              <textarea
                className="input-premium py-3 px-4 text-[10px] font-bold uppercase tracking-widest min-h-[120px] resize-none rounded-sm"
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                placeholder={t('admin.tierDescPlaceholder')}
              />
            </div>
          </div>
          
          <div className="flex justify-end gap-4 mt-4 pt-6 border-t border-[#3f1010]">
            <button 
              onClick={handleCancel}
              className="px-6 py-2.5 text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-white transition-colors"
            >
              {t('admin.cancel')}
            </button>
            <button 
              onClick={() => handleSave(editingId || 'new')}
              className="px-8 py-2.5 bg-[#d21919] hover:bg-[#a41a1a] text-white rounded-sm text-[10px] font-black uppercase tracking-widest transition-all"
            >
              {editingId === 'new' ? t('admin.saveTier') : t('admin.saveChanges')}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};
