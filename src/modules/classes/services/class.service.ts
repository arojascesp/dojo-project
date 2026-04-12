import { api } from '../../../shared/infrastructure/api/api';

export type ClassType = 'GROUP' | 'PRIVATE' | 'SEMINAR';

export interface RecurrenceRuleDto {
  frequency: string;
  daysOfWeek: string[];
  startTime: string;
  durationMinutes: number;
  startDate: string;
  endDate?: string;
}

export interface ClassBlueprint {
  id: string;
  title: string;
  disciplineId: string;
  instructorId: string;
  capacity: number;
  minMembershipTierId?: string | null;
  classType?: ClassType;
  location?: string;
  notes?: string;
  createdBy: string;
  recurrence?: RecurrenceRuleDto;
  isActive?: boolean;
}

export const ClassService = {
  getAll: async (): Promise<ClassBlueprint[]> => {
    const response = await api.get<{ data: ClassBlueprint[] }>('/classes');
    return response.data;
  },
  create: async (data: Omit<ClassBlueprint, 'id'>): Promise<ClassBlueprint> => {
    const response = await api.post<{ data: ClassBlueprint }>('/classes', data);
    return response.data;
  },
  update: async (id: string, data: Partial<ClassBlueprint>): Promise<ClassBlueprint> => {
    const response = await api.patch<{ data: ClassBlueprint }>(`/classes/${id}`, data);
    return response.data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/classes/${id}`);
  }
};
