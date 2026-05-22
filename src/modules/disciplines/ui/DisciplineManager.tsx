import { useState, useEffect } from 'react';
import { DisciplineService, type Discipline } from '../services/discipline.service';
import { useTranslation } from 'react-i18next';
import { Edit, Trash2, Plus, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Modal, Select } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { TierService, type Tier } from '../../tiers/services/tier.service';

export const DisciplineManager = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [opened, { open, close }] = useDisclosure(false);
  const [tiers, setTiers] = useState<Tier[]>([]);

  // Form state
  const [formData, setFormData] = useState<{ name: string; description: string; tierId: string | null }>({
    name: '',
    description: '',
    tierId: null
  });

  const fetchDisciplines = async () => {
    try {
      setLoading(true);
      const data = await DisciplineService.getAll();
      setDisciplines(data);
    } catch (err: any) {
      setError(err.message || 'Error loading disciplines');
    } finally {
      setLoading(false);
    }
  };

  const fetchTiers = async () => {
    try {
      const data = await TierService.getAll();
      setTiers(data);
    } catch (err: any) {
      console.error('Error loading tiers', err);
    }
  };

  const handleEdit = (d: Discipline) => {
    console.log({discipline: d});
    setEditingId(d.id);
    setFormData({
      name: d.name,
      description: d.description,
      tierId: d.tierId || null
    });
    open();
  };

  const handleCreateNew = () => {
    setEditingId('new');
    setFormData({ name: '', description: '', tierId: null });
    open();
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({ name: '', description: '', tierId: null });
    close();
  };

  const handleSave = async (id: string) => {
    try {
      if (id === 'new') {
        await DisciplineService.create(formData);
      } else {
        await DisciplineService.update(id, formData);
      }
      setEditingId(null);
      close();
      await fetchDisciplines();
    } catch (err: any) {
      setError(err.message || 'Error saving discipline');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this discipline?')) return;
    try {
      await DisciplineService.delete(id);
      await fetchDisciplines();
    } catch (err: any) {
      setError(err.message || 'Error deleting discipline');
    }
  };

  useEffect(() => {
    fetchDisciplines();
    fetchTiers();
  }, []);

  return (
    <>
      <div className="flex flex-col gap-6 max-w-5xl w-full mx-auto">
        <button
          onClick={() => navigate('/admin')}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors self-start pb-2"
        >
          <ArrowLeft size={20} />
          {t('admin.back') || 'Volver al panel'}
        </button>

        <div className="glass-card p-6 flex flex-col gap-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl text-white font-medium m-0 flex items-center gap-2">
              {t('disciplines.title') || 'Disciplines'}
            </h2>
          </div>

          {error && <div className="text-red-400 text-sm">{error}</div>}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              <div className="text-gray-400 p-4 text-center col-span-full italic">Loading...</div>
            ) : (
              <>
                <button
                  onClick={handleCreateNew}
                  className="bg-[#d21919]/5 hover:bg-[#d21919]/10 border border-dashed border-[#d21919]/30 p-8 rounded-sm flex flex-col items-center justify-center gap-4 transition-all group min-h-[160px]"
                >
                  <div className="w-14 h-14 rounded-sm bg-[#d21919]/10 flex items-center justify-center text-[#d21919] group-hover:scale-110 group-hover:bg-[#d21919]/20 transition-all shadow-[0_0_20px_rgba(210,25,25,0.1)]">
                    <Plus size={28} />
                  </div>
                  <span className="text-[#d21919] font-black uppercase tracking-widest text-sm">{t('admin.add') || 'Agregar Nueva Disciplina'}</span>
                </button>

                {disciplines.map(d => (
                  <div key={d.id} className="glass-card p-6 flex flex-col justify-between gap-4 hover:shadow-[0_0_30px_rgba(210,25,25,0.1)] group relative overflow-hidden">
                    <div>
                      <h3 className="text-white text-xl m-0 flex items-center gap-2 font-black uppercase tracking-tight">
                        {d.name}
                      </h3>
                      <div className="flex gap-2 mt-1">
                        {d.tierId && (
                          <span className="tag-badge">
                            {tiers.find(t => t.id === d.tierId)?.name || 'Nivel'}
                          </span>
                        )}
                      </div>
                      <p className="text-gray-500 text-sm mt-2 line-clamp-3 leading-relaxed">{d.description || 'Sin descripción'}</p>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-4 border-t border-[#3f1010]">
                      <button onClick={() => handleEdit(d)} className="p-2.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-sm transition-all hover:scale-110">
                        <Edit size={18} />
                      </button>
                      <button onClick={() => handleDelete(d.id)} className="p-2.5 text-gray-400 hover:text-[#d21919] hover:bg-[#d21919]/10 rounded-sm transition-all hover:scale-110">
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
        title={<span className="text-white font-black uppercase tracking-tight text-lg">{editingId === 'new' ? 'Nueva Disciplina 🥋' : 'Editar Disciplina ✏️'}</span>}
        size="lg"
        centered
        overlayProps={{
          backgroundOpacity: 0.55,
          blur: 3,
          color: '#000'
        }}
        styles={{
          content: { backgroundColor: '#0a0a0a', border: '1px solid #3f1010', borderRadius: '2px' },
          header: { backgroundColor: 'transparent' }
        }}
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#d21919] pl-1 mb-1 block">Nombre de la disciplina</label>
              <input
                type="text"
                className="input-premium py-2 px-3 text-sm rounded-sm"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder={t('admin.namePlaceholder')}
                autoFocus
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#d21919] pl-1 mb-1 block">Descripción / Notas</label>
              <textarea
                className="input-premium py-2 px-3 text-[10px] font-bold uppercase tracking-widest min-h-[100px] resize-none rounded-sm"
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                placeholder={t('admin.descPlaceholder')}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#d21919] pl-1 mb-1 block">Nivel / Rango</label>
              <Select
                placeholder="Seleccionar nivel"
                data={tiers.map(t => ({ value: t.id, label: t.name }))}
                value={formData.tierId}
                onChange={(val) => setFormData({ ...formData, tierId: val })}
                variant="unstyled"
                clearable
                searchable
                classNames={{
                  input: 'input-premium py-2 px-3 text-sm h-auto min-h-[42px] rounded-sm',
                  dropdown: 'bg-[#121212] border-[#3f1010] rounded-sm',
                  option: 'text-gray-300 hover:bg-white/5 data-[selected]:bg-[#d21919] data-[selected]:text-white font-bold uppercase tracking-widest text-[10px]'
                }}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-[#3f1010]">
            <button
              onClick={handleCancel}
              className="px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-white transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={() => handleSave(editingId || 'new')}
              className="px-6 py-2 bg-[#d21919] hover:bg-[#a41a1a] text-white rounded-sm text-[10px] font-black uppercase tracking-widest transition-all"
            >
              {editingId === 'new' ? 'Guardar Disciplina' : 'Guardar Cambios'}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};
