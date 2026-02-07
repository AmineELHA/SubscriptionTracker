import apiClient from './api-client';
import { BankStatement, ProcessingResult } from '@/types/bank-statement';

export const bankStatementService = {
  upload: async (file: File): Promise<BankStatement> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await apiClient.post<BankStatement>(
      '/bank-statements/upload',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return response.data;
  },

  process: async (id: string): Promise<ProcessingResult> => {
    const response = await apiClient.post<ProcessingResult>(
      `/bank-statements/${id}/process`
    );
    return response.data;
  },

  getAll: async (): Promise<BankStatement[]> => {
    const response = await apiClient.get<BankStatement[]>('/bank-statements');
    return response.data;
  },

  getById: async (id: string): Promise<BankStatement> => {
    const response = await apiClient.get<BankStatement>(`/bank-statements/${id}`);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/bank-statements/${id}`);
  },
};
