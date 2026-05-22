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
  const [isWeekly, setIsWeekly] = useState(true);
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
      duration: '60',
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
        duration: '60',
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
        duration: '60',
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

  const updateDuration = (val: string) => {
    setFormData(prev => {
      const currentRecurrence = prev.recurrence || {
        frequency: 'WEEKLY',
        startTime: '18:00',
        duration: '60',
        startDate: new Date().toISOString().split('T')[0],
        daysOfWeek: []
      };

      return {
        ...prev,
        recurrence: {
          ...currentRecurrence,
          duration: val,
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
    const weekly = !c.recurrence || c.recurrence.frequency !== 'ONCE';
    setIsWeekly(weekly);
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
    setIsWeekly(true);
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
        duration: '60',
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
                  className="bg-[#d21919]/5 hover:bg-[#d21919]/10 border border-dashed border-[#d21919]/30 p-8 rounded-sm flex flex-col items-center justify-center gap-4 transition-all group min-h-[220px]"
                >
                  <div className="w-14 h-14 rounded-sm bg-[#d21919]/10 flex items-center justify-center text-[#d21919] group-hover:scale-110 group-hover:bg-[#d21919]/20 transition-all shadow-[0_0_20px_rgba(210,25,25,0.1)]">
                    <Plus size={28} />
                  </div>
                  <span className="text-[#d21919] font-black uppercase tracking-widest text-sm">{t('admin.add') || 'Agregar Nueva Clase'}</span>
                </button>

                {classes.map(c => (
                  <div
                    key={c.id}
                    onClick={() => { setViewingClass(c); openDetail(); }}
                    className="glass-card p-6 flex flex-col justify-between gap-4 hover:shadow-[0_0_30px_rgba(210,25,25,0.1)] group cursor-pointer relative overflow-hidden"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="text-white text-xl m-0 flex items-center gap-2 font-black uppercase tracking-tight line-clamp-1">
                          {c.title}
                        </h3>
                        {!c.isActive && <span className="text-[9px] uppercase font-bold tracking-wider bg-[#d21919]/20 text-[#d21919] px-2 py-0.5 rounded-sm border border-[#d21919]/20 shrink-0">Off</span>}
                      </div>
                      <p className="text-gray-500 text-xs m-0 line-clamp-1 mb-3">{c.notes || 'Sin notas'}</p>
                      
                      <div className="flex flex-col gap-2 pt-3 border-t border-[#3f1010]">
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-sm bg-[#d21919]/50 shadow-[0_0_5px_rgba(210,25,25,0.5)]"></div>
                          <span className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">Instructor:</span>
                          <span className="text-white text-[10px] font-bold uppercase tracking-widest">{instructors.find(i => i.id === c.instructorId)?.name || 'Sin asignar'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-sm bg-[#d21919]/50 shadow-[0_0_5px_rgba(210,25,25,0.5)]"></div>
                          <span className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">Disciplina:</span>
                          <span className="text-white text-[10px] font-bold uppercase tracking-widest">{disciplines.find(d => d.id === c.disciplineId)?.name || 'Sin asignar'}</span>
                        </div>
                        
                        {c.recurrence && (
                          <div className="flex flex-col gap-1.5 mt-1 bg-[#121212] p-2 rounded-sm border border-[#3f1010]">
                            <div className="flex flex-wrap gap-1">
                              {c.recurrence.daysOfWeek.map(d => (
                                <span key={d} className="text-[9px] font-bold uppercase tracking-widest bg-[#d21919]/15 text-[#d21919] px-1.5 py-0.5 rounded-sm border border-[#d21919]/20">{d}</span>
                              ))}
                            </div>
                            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest">
                              <span className="text-gray-500">Horario:</span>
                              <span className="text-[#d21919]">{c.recurrence.startTime}</span>
                              <span className="text-[#3f1010]">|</span>
                              <span className="text-gray-500">{c.recurrence.duration} min</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-4 border-t border-[#3f1010]">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleEdit(c); }}
                        className="p-2.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-sm transition-all hover:scale-110"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(c.id); }}
                        className="p-2.5 text-gray-400 hover:text-[#d21919] hover:bg-[#d21919]/10 rounded-sm transition-all hover:scale-110"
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
        title={<span className="text-white font-black uppercase tracking-tight text-lg">{editingId === 'new' ? t('admin.newClassTitle') : t('admin.editClassTitle')}</span>}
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
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              className="input-premium py-2 px-3 text-sm col-span-2 rounded-sm"
              value={formData.title || ''}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              placeholder={t('admin.namePlaceholder')}
              autoFocus
            />
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#d21919] pl-1 mb-1 block">{t('admin.disciplineLabel')}</label>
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
                    styles={{ input: { backgroundColor: 'transparent', borderColor: '#3f1010', color: 'white', borderRadius: '2px' } }}
                  >
                    {disciplines.find(d => d.id === formData.disciplineId)?.name || <span className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">{t('admin.selectDiscipline')}</span>}
                  </InputBase>
                </Combobox.Target>
                <Combobox.Dropdown className="bg-[#121212] border-[#3f1010] shadow-xl rounded-sm">
                  <Combobox.Search
                    value={disciplineSearch}
                    onChange={(event) => setDisciplineSearch(event.currentTarget.value)}
                    placeholder={t('admin.searchDiscipline')}
                    className="bg-transparent border-b border-[#3f1010] text-white p-2 font-bold uppercase tracking-widest text-[10px]"
                  />
                  <Combobox.Options className="max-h-60 overflow-y-auto">
                    {disciplines.filter(d => d.name.toLowerCase().includes(disciplineSearch.toLowerCase())).length > 0 ? (
                      disciplines
                        .filter(d => d.name.toLowerCase().includes(disciplineSearch.toLowerCase()))
                        .map(d => (
                          <Combobox.Option key={d.id} value={d.id} className="hover:bg-white/5 data-[selected]:bg-[#d21919] text-white font-bold uppercase tracking-widest text-[10px]">
                            {d.name}
                          </Combobox.Option>
                        ))
                    ) : (
                      <Combobox.Empty className="p-2 text-gray-500 text-[10px] font-bold uppercase tracking-widest">{t('admin.noDisciplinesFound')}</Combobox.Empty>
                    )}
                  </Combobox.Options>
                </Combobox.Dropdown>
              </Combobox>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#d21919] pl-1 mb-1 block">{t('admin.instructorLabel')}</label>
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
                    styles={{ input: { backgroundColor: 'transparent', borderColor: '#3f1010', color: 'white', borderRadius: '2px' } }}
                  >
                    {instructors.find(u => u.id === formData.instructorId)?.name || <span className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">{t('admin.selectInstructor')}</span>}
                  </InputBase>
                </Combobox.Target>
                <Combobox.Dropdown className="bg-[#121212] border-[#3f1010] shadow-xl rounded-sm">
                  <Combobox.Search
                    value={instructorSearch}
                    onChange={(event) => setInstructorSearch(event.currentTarget.value)}
                    placeholder={t('admin.searchInstructor')}
                    className="bg-transparent border-b border-[#3f1010] text-white p-2 font-bold uppercase tracking-widest text-[10px]"
                  />
                  <Combobox.Options className="max-h-60 overflow-y-auto">
                    {instructors.filter(u => u.name.toLowerCase().includes(instructorSearch.toLowerCase())).length > 0 ? (
                      instructors
                        .filter(u => u.name.toLowerCase().includes(instructorSearch.toLowerCase()))
                        .map(u => (
                          <Combobox.Option key={u.id} value={u.id} className="hover:bg-white/5 data-[selected]:bg-[#d21919] text-white font-bold uppercase tracking-widest text-[10px]">
                            {u.name}
                          </Combobox.Option>
                        ))
                    ) : (
                      <Combobox.Empty className="p-2 text-gray-500 text-[10px] font-bold uppercase tracking-widest">{t('admin.noInstructorsFound')}</Combobox.Empty>
                    )}
                  </Combobox.Options>
                </Combobox.Dropdown>
              </Combobox>
            </div>
            <input
              type="text"
              className="input-premium py-2 px-3 text-[10px] font-bold uppercase tracking-widest col-span-2 rounded-sm"
              value={formData.notes || ''}
              onChange={e => setFormData({ ...formData, notes: e.target.value })}
              placeholder={t('admin.descPlaceholder')}
            />
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#d21919] pl-1">{t('admin.capacityPlaceholder')}</label>
              <input
                type="number"
                className="input-premium py-2 px-3 text-[10px] font-bold uppercase tracking-widest rounded-sm"
                value={formData.capacity || ''}
                onChange={e => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })}
                placeholder={t('admin.capacityPlaceholder')}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#d21919] pl-1 mb-1 block">{t('admin.levelPlaceholder')}</label>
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
                    styles={{ input: { backgroundColor: 'transparent', borderColor: '#3f1010', color: 'white', borderRadius: '2px' } }}
                  >
                    {tiers.find(t => t.id === formData.minMembershipTierId)?.name || t('admin.publicLevel')}
                  </InputBase>
                </Combobox.Target>
                <Combobox.Dropdown className="bg-[#121212] border-[#3f1010] rounded-sm">
                  <Combobox.Search
                    value={tierSearch}
                    onChange={(event) => setTierSearch(event.currentTarget.value)}
                    placeholder={t('admin.searchTier')}
                    className="bg-transparent border-b border-[#3f1010] text-white p-2 font-bold uppercase tracking-widest text-[10px]"
                  />
                  <Combobox.Options className="max-h-60 overflow-y-auto">
                    <Combobox.Option value="none" className="hover:bg-white/5 text-gray-400 font-bold uppercase tracking-widest text-[10px]">{t('admin.publicLevel')}</Combobox.Option>
                    {tiers
                      .filter(t => t.name.toLowerCase().includes(tierSearch.toLowerCase()))
                      .map(t => (
                        <Combobox.Option key={t.id} value={t.id} className="hover:bg-white/5 data-[selected]:bg-[#d21919] text-white font-bold uppercase tracking-widest text-[10px]">
                          {t.name}
                        </Combobox.Option>
                      ))}
                  </Combobox.Options>
                </Combobox.Dropdown>
              </Combobox>
            </div>
            
            {/* ── Todas las semanas Toggle ────────────────── */}
            <div className="col-span-2 flex flex-col gap-2 mt-2 pt-2 border-t border-[#3f1010]">
              <div className="flex items-center gap-4">
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#d21919] pl-1">
                  Todas las semanas
                </label>
                <div className="flex gap-2">
                  {[{ label: 'Sí', value: true }, { label: 'No', value: false }].map(opt => (
                    <button
                      key={String(opt.value)}
                      type="button"
                      onClick={() => {
                        setIsWeekly(opt.value);
                        setFormData(prev => ({
                          ...prev,
                          recurrence: {
                            frequency: opt.value ? 'WEEKLY' : 'ONCE',
                            daysOfWeek: opt.value ? (prev.recurrence?.daysOfWeek ?? []) : [],
                            startTime: prev.recurrence?.startTime ?? '18:00',
                            duration: prev.recurrence?.duration ?? '60',
                            startDate: prev.recurrence?.startDate ?? new Date().toISOString().split('T')[0]
                          }
                        }));
                      }}
                      className={`text-[10px] font-bold uppercase tracking-widest px-4 py-1.5 rounded-sm transition-all duration-300 ${
                        isWeekly === opt.value
                          ? 'bg-[#d21919] text-white'
                          : 'bg-[#121212] text-gray-400 hover:bg-[#1a1a1a] border border-[#3f1010]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Días de la semana — solo si es recurrente */}
              {isWeekly && (
                <>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 pl-1">{t('admin.recurrenceLabel')}</label>
                  <div className="flex flex-wrap gap-2 mb-1">
                    {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map(d => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => toggleDay(d)}
                        className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-sm transition-all duration-300 ${formData.recurrence?.daysOfWeek?.includes(d) ? 'bg-[#d21919] text-white border-[#d21919]' : 'bg-[#121212] text-gray-400 hover:bg-[#1a1a1a] border border-[#3f1010]'}`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </>
              )}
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
                      styles={{ input: { backgroundColor: 'transparent', borderColor: '#3f1010', color: 'white', textAlign: 'center', borderRadius: '2px' } }}
                    >
                      {formData.recurrence?.startTime?.split(':')[0] || '18'}
                    </InputBase>
                  </Combobox.Target>
                  <Combobox.Dropdown className="bg-[#121212] border-[#3f1010] max-h-40 overflow-y-auto rounded-sm">
                    <Combobox.Options>
                      {hours.map(h => <Combobox.Option key={h} value={h} className="hover:bg-white/5 data-[selected]:bg-[#d21919] text-white font-bold uppercase tracking-widest text-[10px]">{h}</Combobox.Option>)}
                    </Combobox.Options>
                  </Combobox.Dropdown>
                </Combobox>
                
                <span className="text-[#d21919] font-black">:</span>
                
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
                      styles={{ input: { backgroundColor: 'transparent', borderColor: '#3f1010', color: 'white', textAlign: 'center', borderRadius: '2px' } }}
                    >
                      {formData.recurrence?.startTime?.split(':')[1] || '00'}
                    </InputBase>
                  </Combobox.Target>
                  <Combobox.Dropdown className="bg-[#121212] border-[#3f1010] rounded-sm">
                    <Combobox.Options>
                      {minutes.map(m => <Combobox.Option key={m} value={m} className="hover:bg-white/5 data-[selected]:bg-[#d21919] text-white font-bold uppercase tracking-widest text-[10px]">{m}</Combobox.Option>)}
                    </Combobox.Options>
                  </Combobox.Dropdown>
                </Combobox>
                
                <span className="text-[#3f1010] mx-2">|</span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#d21919]">{t('admin.durationLabel')}:</span>
                
                <Combobox
                  store={durationCombobox}
                  onOptionSubmit={(val) => {
                    updateDuration(val);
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
                      styles={{ input: { backgroundColor: 'transparent', borderColor: '#3f1010', color: 'white', borderRadius: '2px' } }}
                    >
                      <span className="text-[10px] font-bold uppercase tracking-widest">{formData.recurrence?.duration || '60'} {t('admin.min')}</span>
                    </InputBase>
                  </Combobox.Target>
                  <Combobox.Dropdown className="bg-[#121212] border-[#3f1010] rounded-sm">
                    <Combobox.Options>
                      {durations.map(d => <Combobox.Option key={d} value={d.toString()} className="hover:bg-white/5 data-[selected]:bg-[#d21919] text-white font-bold uppercase tracking-widest text-[10px]">{d} {t('admin.min')}</Combobox.Option>)}
                    </Combobox.Options>
                  </Combobox.Dropdown>
                </Combobox>
              </div>
            </div>

            {/* Fecha: "inicio de la serie" si es semanal, "fecha exacta" si es única */}
            <div className="col-span-2 flex flex-col gap-1 mt-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#d21919] pl-1 mb-1 block">
                {isWeekly ? 'Fecha de inicio de la serie' : 'Fecha de la clase'}
              </label>
              <input
                type="date"
                className="input-premium py-2 px-3 text-[10px] font-bold uppercase tracking-widest w-full rounded-sm"
                value={formData.recurrence?.startDate || ''}
                onChange={e => setFormData({
                  ...formData,
                  recurrence: {
                    frequency: isWeekly ? 'WEEKLY' : 'ONCE',
                    daysOfWeek: formData.recurrence?.daysOfWeek ?? [],
                    startTime: formData.recurrence?.startTime ?? '18:00',
                    duration: formData.recurrence?.duration ?? '60',
                    ...formData.recurrence,
                    startDate: e.target.value
                  }
                })}
              />
            </div>
          </div>
          
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-[#3f1010]">
            <button 
              onClick={handleCancel}
              className="px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-white transition-colors"
            >
              {t('admin.cancel')}
            </button>
            <button 
              onClick={() => handleSave(editingId || 'new')}
              className="px-6 py-2 bg-[#d21919] hover:bg-[#a41a1a] text-white rounded-sm text-[10px] font-black uppercase tracking-widest transition-all"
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
