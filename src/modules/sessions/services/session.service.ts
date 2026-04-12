import { api } from '../../../shared/infrastructure/api/api';

export interface SessionData {
  id: string;
  classId: string;
  startTime: string;
  endTime: string;
  status: string;
  currentCapacity: number;
}

export const SessionService = {
  getBetweenDates: async (fromDate: string, toDate: string): Promise<SessionData[]> => {
    const response = await api.get<{ data: SessionData[] }>(`/sessions?fromDate=${fromDate}&toDate=${toDate}`);
    return response.data;
  }
};
