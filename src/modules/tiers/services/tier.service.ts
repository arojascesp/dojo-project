import { api } from '../../../shared/infrastructure/api/api';

export interface Tier {
  id: string;
  name: string;
  level: number;
  description: string;
}

export const TierService = {
  getAll: async (): Promise<Tier[]> => {
    const response = await api.get<{ data: Tier[] }>('/tiers');
    return response.data;
  },

  create: async (tier: Omit<Tier, 'id'>): Promise<Tier> => {
    const response = await api.post<{ data: Tier }>('/tiers', tier);
    return response.data;
  },

  update: async (id: string, tier: Partial<Tier>): Promise<Tier> => {
    const response = await api.patch<{ data: Tier }>(`/tiers/${id}`, tier);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/tiers/${id}`);
  }
};
