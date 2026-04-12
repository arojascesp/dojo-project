import { api } from '../../../shared/infrastructure/api/api';
import type { User } from '../../auth/application/AuthContext';

export const UserService = {
  getAll: async (): Promise<User[]> => {
    const response = await api.get<{ data: User[] }>('/users');
    return response.data;
  },
  getInstructors: async (): Promise<User[]> => {
    // Attempting to filter from API or falling back to filtering client-side
    const response = await api.get<{ data: User[] }>('/users');
    // Assuming backend might not filter by role, or we filter client-side just in case
    return response.data.filter(u => u.role === 'INSTRUCTOR' || u.role === 'ADMIN');
  }
};
