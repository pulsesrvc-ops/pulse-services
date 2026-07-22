import apiClient from "@/shared/lib/api-client";
import { Provider, CreateProviderData } from "../domain/provider.types";

export class FlaskProviderRepository {
  async getProviders(): Promise<Provider[]> {
    const response = await apiClient.get('/api/providers');
    return response.data;
  }

  async createProvider(data: CreateProviderData): Promise<Provider> {
    const response = await apiClient.post('/api/providers', data);
    return response.data;
  }

  async updateProvider(id: string, data: Partial<CreateProviderData>): Promise<Provider> {
    const response = await apiClient.put(`/api/providers/${id}`, data);
    return response.data;
  }

  async deleteProvider(id: string): Promise<void> {
    await apiClient.delete(`/api/providers/${id}`);
  }
}
