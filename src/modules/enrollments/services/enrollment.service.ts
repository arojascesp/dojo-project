import { api } from '../../../shared/infrastructure/api/api';

export const EnrollmentService = {
  enroll: async (sessionId: string): Promise<void> => {
    await api.post('/enrollments', { sessionId });
  }
};
