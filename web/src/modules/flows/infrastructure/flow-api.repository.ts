import apiClient from '@/shared/lib/api-client';

export class FlowApiRepository {
  async listFlows(): Promise<{ id: string; name: string; isActive: boolean; created_at: string }[]> {
    const response = await apiClient.get('/api/flows');
    return response.data;
  }

  async getFlow(id: string): Promise<any> {
    const response = await apiClient.get(`/api/flows/${id}`);
    return response.data;
  }

  async createFlow(name: string): Promise<{ flowId: string }> {
    const response = await apiClient.post('/api/flows', { name });
    return response.data;
  }

  async saveFlow(id: string, flowData: any): Promise<{ message: string; flowId: string }> {
    const response = await apiClient.put(`/api/flows/${id}`, flowData);
    return response.data;
  }

  async activateFlow(id: string): Promise<void> {
    await apiClient.patch(`/api/flows/${id}/activate`);
  }

  async deleteFlow(id: string): Promise<void> {
    await apiClient.delete(`/api/flows/${id}`);
  }
}
