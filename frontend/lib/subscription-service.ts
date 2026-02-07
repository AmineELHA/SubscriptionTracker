import apiClient from '@/lib/api-client';
import {
  Subscription,
  CreateSubscriptionRequest,
  UpdateSubscriptionRequest,
} from '@/types/subscription';

export const subscriptionService = {
  async getAll(): Promise<Subscription[]> {
    const response = await apiClient.get<Subscription[]>('/subscriptions');
    return response.data;
  },

  async getActive(): Promise<Subscription[]> {
    const response = await apiClient.get<Subscription[]>('/subscriptions/active');
    return response.data;
  },

  async getUpcoming(days: number = 30): Promise<Subscription[]> {
    const response = await apiClient.get<Subscription[]>(
      `/subscriptions/upcoming?days=${days}`
    );
    return response.data;
  },

  async getById(id: string): Promise<Subscription> {
    const response = await apiClient.get<Subscription>(`/subscriptions/${id}`);
    return response.data;
  },

  async create(data: CreateSubscriptionRequest): Promise<Subscription> {
    const response = await apiClient.post<Subscription>('/subscriptions', data);
    return response.data;
  },

  async update(id: string, data: UpdateSubscriptionRequest): Promise<Subscription> {
    const response = await apiClient.put<Subscription>(`/subscriptions/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/subscriptions/${id}`);
  },

  async pause(id: string): Promise<Subscription> {
    const response = await apiClient.patch<Subscription>(`/subscriptions/${id}/pause`);
    return response.data;
  },

  async resume(id: string): Promise<Subscription> {
    const response = await apiClient.patch<Subscription>(`/subscriptions/${id}/resume`);
    return response.data;
  },
};
