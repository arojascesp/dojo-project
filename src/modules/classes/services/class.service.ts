import { api } from '../../../shared/infrastructure/api/api';

export type ClassType = 'GROUP' | 'PRIVATE' | 'SEMINAR';

export type Frequency = 'WEEKLY' | 'ONCE';

export interface RecurrenceRuleDto {
  /** WEEKLY = clase recurrente por día de semana; ONCE = clase de una sola vez en una fecha exacta */
  frequency: Frequency;
  daysOfWeek: string[];
  startDate: string;
  endDate?: string;
  /** HH:mm — hora de inicio de la clase */
  startTime: string;
  /** Duración como string (ej. "60"). Parsear con parseInt() donde se necesite mostrar como número. */
  duration: string;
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
