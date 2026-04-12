import { api } from '../../../shared/infrastructure/api/api';

export const AdminSessionService = {
  generate: async (startDate: string, endDate: string): Promise<void> => {
    await api.post('/sessions/generate', { startDate, endDate });
  }
};
