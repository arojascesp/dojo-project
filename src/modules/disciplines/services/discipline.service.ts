import { api } from '../../../shared/infrastructure/api/api';

export interface Discipline {
  id: string;
  name: string;
  description: string;
  tierId?: string | null;
}

export const DisciplineService = {
  getAll: async (): Promise<Discipline[]> => {
    const response = await api.get<{ data: Discipline[] }>('/disciplines');
    return response.data;
  },
  create: async (data: Omit<Discipline, 'id'>): Promise<Discipline> => {
    const response = await api.post<{ data: Discipline }>('/disciplines', data);
    return response.data;
  },
  update: async (id: string, data: Partial<Discipline>): Promise<Discipline> => {
    const response = await api.patch<{ data: Discipline }>(`/disciplines/${id}`, data);
    return response.data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/disciplines/${id}`);
  }
};
