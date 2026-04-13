import { useState, useEffect } from 'react';
import { ClassService, type ClassBlueprint } from '../services/class.service';
import { TierService, type Tier } from '../../tiers/services/tier.service';
import { DisciplineService, type Discipline } from '../../disciplines/services/discipline.service';
import { UserService } from '../../users/services/user.service';
import type { User } from '../../auth/application/AuthContext';
import { useTranslation } from 'react-i18next';
import { Edit, Trash2, Plus, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Combobox, useCombobox, InputBase, Modal } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { ClassDetailModal } from './ClassDetailModal';

export const ClassManager = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [classes, setClasses] = useState<ClassBlueprint[]>([]);
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [instructors, setInstructors] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewingClass, setViewingClass] = useState<ClassBlueprint | null>(null);
  const [disciplineSearch, setDisciplineSearch] = useState('');
  const [instructorSearch, setInstructorSearch] = useState('');
  const [tierSearch, setTierSearch] = useState('');
  const [opened, { open, close }] = useDisclosure(false);
  const [detailOpened, { open: openDetail, close: closeDetail }] = useDisclosure(false);

  // Combobox stores
  const disciplineCombobox = useCombobox({
    onDropdownClose: () => {
      disciplineCombobox.resetSelectedOption();
      setDisciplineSearch('');
    }
  });
  const instructorCombobox = useCombobox({
    onDropdownClose: () => {
      instructorCombobox.resetSelectedOption();
      setInstructorSearch('');
    }
  });
  const tierCombobox = useCombobox({
    onDropdownClose: () => {
      tierCombobox.resetSelectedOption();
      setTierSearch('');
    }
  });
  const hourCombobox = useCombobox();
  const minuteCombobox = useCombobox();
  const durationCombobox = useCombobox();

  // Form state
  const [formData, setFormData] = useState<Partial<ClassBlueprint>>({
    title: '',
    notes: '',
    disciplineId: '',
    instructorId: '',
    capacity: 20,
    minMembershipTierId: '',
    createdBy: 'admin', // assuming a default for now
    isActive: true,
    recurrence: {
      frequency: 'WEEKLY',
      daysOfWeek: ['MON', 'WED'],
      startTime: '18:00',
      durationMinutes: 60,
      startDate: new Date().toISOString().split('T')[0]
    }
  });

  const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
  const minutes = Array.from({ length: 12 }, (_, i) => (i * 5).toString().padStart(2, '0'));
  const durations = [30, 45, 60, 90, 120, 150, 180];

  const toggleDay = (day: string) => {
    const currentDays = formData.recurrence?.daysOfWeek || [];
    const newDays = currentDays.includes(day)
      ? currentDays.filter(d => d !== day)
      : [...currentDays, day];

    setFormData(prev => {
      const currentRecurrence = prev.recurrence || {
        frequency: 'WEEKLY',
        startTime: '18:00',
        durationMinutes: 60,
        startDate: new Date().toISOString().split('T')[0],
        daysOfWeek: []
      };

      return {
        ...prev,
        recurrence: {
          ...currentRecurrence,
          daysOfWeek: newDays
        }
      };
    });
  };

  const updateTime = (type: 'hour' | 'minute', val: string) => {
    const current = (formData.recurrence?.startTime || '18:00').split(':');
    const newTime = type === 'hour' ? `${val}:${current[1]}` : `${current[0]}:${val}`;
    setFormData(prev => {
      const currentRecurrence = prev.recurrence || {
        frequency: 'WEEKLY',
        startTime: '18:00',
        durationMinutes: 60,
        startDate: new Date().toISOString().split('T')[0],
        daysOfWeek: []
      };

      return {
        ...prev,
        recurrence: {
          ...currentRecurrence,
          startTime: newTime
        }
      };
    });
  };

  const updateDuration = (val: number) => {
    setFormData(prev => {
      const currentRecurrence = prev.recurrence || {
        frequency: 'WEEKLY',
        startTime: '18:00',
        durationMinutes: 60,
        startDate: new Date().toISOString().split('T')[0],
        daysOfWeek: []
      };

      return {
        ...prev,
        recurrence: {
          ...currentRecurrence,
          durationMinutes: val
        }
      };
    });
  };

	const fetchData = async () => {
		try {
			setLoading(true);
			const [classesData, tiersData, disciplinesData, instructorsData] = await Promise.all([
				ClassService.getAll(),
				TierService.getAll(),
				DisciplineService.getAll(),
				UserService.getInstructors()
			]);
			console.log({ classesData, tiersData, disciplinesData, instructorsData });
			setClasses(classesData);
			setTiers(tiersData);
			setDisciplines(disciplinesData);
			setInstructors(instructorsData);
		} catch (err: any) {
			setError(err.message || 'Error loading data');
		} finally {
			setLoading(false);
		}
	};

  useEffect(() => {
    fetchData();
  }, []);

  const handleEdit = (c: ClassBlueprint) => {
    setEditingId(c.id);
    setFormData({
      title: c.title,
      notes: c.notes,
      disciplineId: c.disciplineId,
      instructorId: c.instructorId,
      capacity: c.capacity,
      minMembershipTierId: c.minMembershipTierId,
      classType: c.classType,
      location: c.location,
      createdBy: c.createdBy,
      isActive: c.isActive,
      recurrence: c.recurrence ? {
        ...c.recurrence,
        startDate: c.recurrence.startDate ? new Date(c.recurrence.startDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
      } : undefined
    });
    open();
  };

  const handleCreateNew = () => {
    setEditingId('new');
    setFormData({
      title: '',
      notes: '',
      disciplineId: '',
      instructorId: '',
      capacity: 20,
      minMembershipTierId: '',
      createdBy: 'admin',
      isActive: true,
      recurrence: {
        frequency: 'WEEKLY',
        daysOfWeek: [],
        startTime: '18:00',
        durationMinutes: 60,
        startDate: new Date().toISOString().split('T')[0]
      }
    });
    open();
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({});
    close();
  };

  const handleSave = async (id: string) => {
    try {
      const tierId = formData.minMembershipTierId === '' ? null : formData.minMembershipTierId;
      const formattedData = {
        ...formData,
        minMembershipTierId: tierId,
        recurrence: formData.recurrence ? {
          ...formData.recurrence,
          startDate: new Date(formData.recurrence.startDate).toISOString(),
          endDate: formData.recurrence.endDate ? new Date(formData.recurrence.endDate).toISOString() : undefined
        } : undefined
      };

      if (id === 'new') {
        await ClassService.create(formattedData as any);
      } else {
        await ClassService.update(id, formattedData as any);
      }
      setEditingId(null);
      close();
      await fetchData();
    } catch (err: any) {
      setError(err.message || 'Error saving class');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this class?')) return;
    try {
      await ClassService.delete(id);
      await fetchData();
    } catch (err: any) {
      setError(err.message || 'Error deleting class');
    }
  };

  return (
    <>
      <div className="flex flex-col gap-6 max-w-6xl w-full mx-auto">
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
              {t('classes.title') || 'Classes'}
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
                  className="bg-blue-500/5 hover:bg-blue-500/10 border border-dashed border-blue-500/30 p-8 rounded-2xl flex flex-col items-center justify-center gap-4 transition-all group min-h-[220px]"
                >
                  <div className="w-14 h-14 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:scale-110 group-hover:bg-blue-500/20 transition-all shadow-[0_0_20px_rgba(59,130,246,0.1)]">
                    <Plus size={28} />
                  </div>
                  <span className="text-blue-400 font-medium">{t('admin.add') || 'Agregar Nueva Clase'}</span>
                </button>

                {classes.map(c => (
                  <div
                    key={c.id}
                    onClick={() => { setViewingClass(c); openDetail(); }}
                    className="bg-black/40 p-6 rounded-2xl flex flex-col justify-between gap-4 border border-white/[0.05] hover:border-blue-500/30 transition-all hover:bg-blue-500/[0.03] hover:shadow-[0_0_30px_rgba(59,130,246,0.1)] group cursor-pointer"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="text-white text-lg m-0 flex items-center gap-2 font-semibold line-clamp-1">
                          {c.title}
                        </h3>
                        {!c.isActive && <span className="text-[9px] uppercase font-bold tracking-wider bg-red-500/20 text-red-500 px-2 py-0.5 rounded-full border border-red-500/20 shrink-0">Off</span>}
                      </div>
                      <p className="text-gray-500 text-xs m-0 line-clamp-1 mb-3">{c.notes || 'Sin notas'}</p>
                      
                      <div className="flex flex-col gap-2 pt-3 border-t border-white/[0.03]">
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/50 shadow-[0_0_5px_rgba(16,185,129,0.5)]"></div>
                          <span className="text-gray-400 text-[11px]">Instructor:</span>
                          <span className="text-white text-[11px] font-medium">{instructors.find(i => i.id === c.instructorId)?.name || 'Sin asignar'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-blue-500/50 shadow-[0_0_5px_rgba(59,130,246,0.5)]"></div>
                          <span className="text-gray-400 text-[11px]">Disciplina:</span>
                          <span className="text-white text-[11px] font-medium">{disciplines.find(d => d.id === c.disciplineId)?.name || 'Sin asignar'}</span>
                        </div>
                        
                        {c.recurrence && (
                          <div className="flex flex-col gap-1.5 mt-1 bg-white/[0.02] p-2 rounded-lg border border-white/[0.03]">
                            <div className="flex flex-wrap gap-1">
                              {c.recurrence.daysOfWeek.map(d => (
                                <span key={d} className="text-[9px] font-bold bg-blue-500/15 text-blue-400 px-1.5 py-0.5 rounded border border-blue-500/20">{d}</span>
                              ))}
                            </div>
                            <div className="flex items-center gap-2 text-[10px]">
                              <span className="text-gray-500">Horario:</span>
                              <span className="text-blue-300 font-mono">{c.recurrence.startTime}</span>
                              <span className="text-gray-600">|</span>
                              <span className="text-gray-500">{c.recurrence.durationMinutes} min</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-4 border-t border-white/[0.03]">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleEdit(c); }}
                        className="p-2.5 text-blue-400 hover:bg-blue-400/15 rounded-xl transition-all hover:scale-110"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(c.id); }}
                        className="p-2.5 text-red-400 hover:bg-red-400/15 rounded-xl transition-all hover:scale-110"
                      >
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
        title={<span className="text-white font-medium text-lg">{editingId === 'new' ? t('admin.newClassTitle') : t('admin.editClassTitle')}</span>}
        size="lg"
        centered
        overlayProps={{
          backgroundOpacity: 0.55,
          blur: 3,
          color: '#000'
        }}
        styles={{
          content: { backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px' },
          header: { backgroundColor: 'transparent' }
        }}
      >
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              className="input-premium py-2 px-3 text-sm col-span-2"
              value={formData.title || ''}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              placeholder={t('admin.namePlaceholder')}
              autoFocus
            />
            <div className="flex flex-col gap-1">
              <label className="text-xs text-blue-400 pl-1 mb-1 block">{t('admin.disciplineLabel')}</label>
              <Combobox
                store={disciplineCombobox}
                onOptionSubmit={(val) => {
                  setFormData({ ...formData, disciplineId: val });
                  disciplineCombobox.closeDropdown();
                }}
              >
                <Combobox.Target>
                  <InputBase
                    component="button"
                    type="button"
                    pointer
                    rightSection={<Combobox.Chevron />}
                    onClick={() => disciplineCombobox.toggleDropdown()}
                    className="w-full"
                    styles={{ input: { backgroundColor: 'transparent', borderColor: 'rgba(59,130,246,0.3)', color: 'white' } }}
                  >
                    {disciplines.find(d => d.id === formData.disciplineId)?.name || <span className="text-gray-400">{t('admin.selectDiscipline')}</span>}
                  </InputBase>
                </Combobox.Target>
                <Combobox.Dropdown className="bg-slate-800 border-blue-500/30 shadow-xl">
                  <Combobox.Search
                    value={disciplineSearch}
                    onChange={(event) => setDisciplineSearch(event.currentTarget.value)}
                    placeholder={t('admin.searchDiscipline')}
                    className="bg-transparent border-b border-blue-500/20 text-white p-2"
                  />
                  <Combobox.Options className="max-h-60 overflow-y-auto">
                    {disciplines.filter(d => d.name.toLowerCase().includes(disciplineSearch.toLowerCase())).length > 0 ? (
                      disciplines
                        .filter(d => d.name.toLowerCase().includes(disciplineSearch.toLowerCase()))
                        .map(d => (
                          <Combobox.Option key={d.id} value={d.id} className="hover:bg-slate-700 text-white">
                            {d.name}
                          </Combobox.Option>
                        ))
                    ) : (
                      <Combobox.Empty className="p-2 text-gray-500 text-xs italic">{t('admin.noDisciplinesFound')}</Combobox.Empty>
                    )}
                  </Combobox.Options>
                </Combobox.Dropdown>
              </Combobox>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-blue-400 pl-1 mb-1 block">{t('admin.instructorLabel')}</label>
              <Combobox
                store={instructorCombobox}
                onOptionSubmit={(val) => {
                  setFormData({ ...formData, instructorId: val });
                  instructorCombobox.closeDropdown();
                }}
              >
                <Combobox.Target>
                  <InputBase
                    component="button"
                    type="button"
                    pointer
                    rightSection={<Combobox.Chevron />}
                    onClick={() => instructorCombobox.toggleDropdown()}
                    className="w-full"
                    styles={{ input: { backgroundColor: 'transparent', borderColor: 'rgba(59,130,246,0.3)', color: 'white' } }}
                  >
                    {instructors.find(u => u.id === formData.instructorId)?.name || <span className="text-gray-400">{t('admin.selectInstructor')}</span>}
                  </InputBase>
                </Combobox.Target>
                <Combobox.Dropdown className="bg-slate-800 border-blue-500/30 shadow-xl">
                  <Combobox.Search
                    value={instructorSearch}
                    onChange={(event) => setInstructorSearch(event.currentTarget.value)}
                    placeholder={t('admin.searchInstructor')}
                    className="bg-transparent border-b border-blue-500/20 text-white p-2"
                  />
                  <Combobox.Options className="max-h-60 overflow-y-auto">
                    {instructors.filter(u => u.name.toLowerCase().includes(instructorSearch.toLowerCase())).length > 0 ? (
                      instructors
                        .filter(u => u.name.toLowerCase().includes(instructorSearch.toLowerCase()))
                        .map(u => (
                          <Combobox.Option key={u.id} value={u.id} className="hover:bg-slate-700 text-white">
                            {u.name}
                          </Combobox.Option>
                        ))
                    ) : (
                      <Combobox.Empty className="p-2 text-gray-500 text-xs italic">{t('admin.noInstructorsFound')}</Combobox.Empty>
                    )}
                  </Combobox.Options>
                </Combobox.Dropdown>
              </Combobox>
            </div>
            <input
              type="text"
              className="input-premium py-2 px-3 text-sm col-span-2"
              value={formData.notes || ''}
              onChange={e => setFormData({ ...formData, notes: e.target.value })}
              placeholder={t('admin.descPlaceholder')}
            />
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 pl-1">{t('admin.capacityPlaceholder')}</label>
              <input
                type="number"
                className="input-premium py-2 px-3 text-sm"
                value={formData.capacity || ''}
                onChange={e => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })}
                placeholder={t('admin.capacityPlaceholder')}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-blue-400 pl-1 mb-1 block">{t('admin.levelPlaceholder')}</label>
              <Combobox
                store={tierCombobox}
                onOptionSubmit={(val) => {
                  setFormData({ ...formData, minMembershipTierId: val === 'none' ? '' : val });
                  tierCombobox.closeDropdown();
                }}
              >
                <Combobox.Target>
                  <InputBase
                    component="button"
                    type="button"
                    pointer
                    rightSection={<Combobox.Chevron />}
                    onClick={() => tierCombobox.toggleDropdown()}
                    className="w-full"
                    styles={{ input: { backgroundColor: 'transparent', borderColor: 'rgba(59,130,246,0.3)', color: 'white' } }}
                  >
                    {tiers.find(t => t.id === formData.minMembershipTierId)?.name || t('admin.publicLevel')}
                  </InputBase>
                </Combobox.Target>
                <Combobox.Dropdown className="bg-slate-800 border-blue-500/30">
                  <Combobox.Search
                    value={tierSearch}
                    onChange={(event) => setTierSearch(event.currentTarget.value)}
                    placeholder={t('admin.searchTier')}
                    className="bg-transparent border-b border-blue-500/20 text-white p-2"
                  />
                  <Combobox.Options className="max-h-60 overflow-y-auto">
                    <Combobox.Option value="none" className="hover:bg-slate-700 text-gray-400 italic">{t('admin.publicLevel')}</Combobox.Option>
                    {tiers
                      .filter(t => t.name.toLowerCase().includes(tierSearch.toLowerCase()))
                      .map(t => (
                        <Combobox.Option key={t.id} value={t.id} className="hover:bg-slate-700 text-white">
                          {t.name}
                        </Combobox.Option>
                      ))}
                  </Combobox.Options>
                </Combobox.Dropdown>
              </Combobox>
            </div>
            
            <div className="col-span-2 flex flex-col gap-2 mt-2 pt-2 border-t border-blue-500/20">
              <label className="text-xs text-blue-400 pl-1">{t('admin.recurrenceLabel')}</label>
              <div className="flex flex-wrap gap-2 mb-1">
                {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map(d => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleDay(d)}
                    className={`text-xs px-3 py-1 rounded-full transition-all duration-300 ${formData.recurrence?.daysOfWeek?.includes(d) ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)] border-blue-500' : 'bg-black/40 text-gray-400 hover:bg-black/60 border border-blue-500/20'}`}
                  >
                    {d}
                  </button>
                ))}
              </div>
              <div className="flex gap-2 items-center">
                <Combobox
                  store={hourCombobox}
                  onOptionSubmit={(val) => {
                    updateTime('hour', val);
                    hourCombobox.closeDropdown();
                  }}
                >
                  <Combobox.Target>
                    <InputBase
                      component="button"
                      type="button"
                      pointer
                      onClick={() => hourCombobox.toggleDropdown()}
                      className="w-20"
                      styles={{ input: { backgroundColor: 'transparent', borderColor: 'rgba(59,130,246,0.3)', color: 'white', textAlign: 'center' } }}
                    >
                      {formData.recurrence?.startTime?.split(':')[0] || '18'}
                    </InputBase>
                  </Combobox.Target>
                  <Combobox.Dropdown className="bg-slate-800 border-blue-500/30 max-h-40 overflow-y-auto">
                    <Combobox.Options>
                      {hours.map(h => <Combobox.Option key={h} value={h} className="hover:bg-slate-700 text-white">{h}</Combobox.Option>)}
                    </Combobox.Options>
                  </Combobox.Dropdown>
                </Combobox>
                
                <span className="text-blue-400 font-bold">:</span>
                
                <Combobox
                  store={minuteCombobox}
                  onOptionSubmit={(val) => {
                    updateTime('minute', val);
                    minuteCombobox.closeDropdown();
                  }}
                >
                  <Combobox.Target>
                    <InputBase
                      component="button"
                      type="button"
                      pointer
                      onClick={() => minuteCombobox.toggleDropdown()}
                      className="w-20"
                      styles={{ input: { backgroundColor: 'transparent', borderColor: 'rgba(59,130,246,0.3)', color: 'white', textAlign: 'center' } }}
                    >
                      {formData.recurrence?.startTime?.split(':')[1] || '00'}
                    </InputBase>
                  </Combobox.Target>
                  <Combobox.Dropdown className="bg-slate-800 border-blue-500/30">
                    <Combobox.Options>
                      {minutes.map(m => <Combobox.Option key={m} value={m} className="hover:bg-slate-700 text-white">{m}</Combobox.Option>)}
                    </Combobox.Options>
                  </Combobox.Dropdown>
                </Combobox>
                
                <span className="text-blue-500/50 mx-2">|</span>
                <span className="text-xs text-blue-400/80">{t('admin.durationLabel')}:</span>
                
                <Combobox
                  store={durationCombobox}
                  onOptionSubmit={(val) => {
                    updateDuration(parseInt(val));
                    durationCombobox.closeDropdown();
                  }}
                >
                  <Combobox.Target>
                    <InputBase
                      component="button"
                      type="button"
                      pointer
                      onClick={() => durationCombobox.toggleDropdown()}
                      className="w-28"
                      styles={{ input: { backgroundColor: 'transparent', borderColor: 'rgba(59,130,246,0.3)', color: 'white' } }}
                    >
                      {formData.recurrence?.durationMinutes || 60} {t('admin.min')}
                    </InputBase>
                  </Combobox.Target>
                  <Combobox.Dropdown className="bg-slate-800 border-blue-500/30">
                    <Combobox.Options>
                      {durations.map(d => <Combobox.Option key={d} value={d.toString()} className="hover:bg-slate-700 text-white">{d} {t('admin.min')}</Combobox.Option>)}
                    </Combobox.Options>
                  </Combobox.Dropdown>
                </Combobox>
              </div>
            </div>

            <div className="col-span-2 flex flex-col gap-1 mt-2">
              <label className="text-xs text-blue-400 pl-1 mb-1 block">Fecha de inicio de la serie</label>
              <input
                type="date"
                className="input-premium py-2 px-3 text-sm w-full"
                value={formData.recurrence?.startDate || ''}
                onChange={e => setFormData({
                  ...formData,
                  recurrence: {
                    frequency: 'WEEKLY',
                    daysOfWeek: [],
                    startTime: '18:00',
                    durationMinutes: 60,
                    ...formData.recurrence,
                    startDate: e.target.value
                  }
                })}
              />
            </div>
          </div>
          
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-700/50">
            <button 
              onClick={handleCancel}
              className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
            >
              {t('admin.cancel')}
            </button>
            <button 
              onClick={() => handleSave(editingId || 'new')}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-medium shadow-[0_0_20px_rgba(37,99,235,0.3)] transition-all"
            >
              {editingId === 'new' ? t('admin.saveClass') : t('admin.saveChanges')}
            </button>
          </div>
        </div>
      </Modal>

      <ClassDetailModal
        classBlueprint={viewingClass}
        opened={detailOpened}
        onClose={() => { closeDetail(); setViewingClass(null); }}
        tiers={tiers}
        disciplines={disciplines}
        instructors={instructors}
        onEdit={(c) => handleEdit(c)}
      />
    </>
  );
};
