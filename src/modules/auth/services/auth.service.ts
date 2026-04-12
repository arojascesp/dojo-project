import { api } from '../../../shared/infrastructure/api/api';

export const AuthService = {
  register: async (data: any): Promise<void> => {
    await api.post('/users', data);
  },
  login: async (email: string, password: string): Promise<{ token: string; user: any }> => {
    const response = await api.post<{ data: { token: string; user: any } }>('/auth/login', {
      email,
      password,
    });
    return response.data;
  }
};
