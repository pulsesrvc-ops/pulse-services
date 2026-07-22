import apiClient from "@/shared/lib/api-client";
import { Service, CreateServiceData } from "../domain/service.types";

export class FlaskServiceRepository {
  async getServices(): Promise<Service[]> {
    const response = await apiClient.get('/api/services');
    return response.data;
  }

  async createService(data: CreateServiceData): Promise<Service> {
    const response = await apiClient.post('/api/services', data);
    return response.data;
  }

  async deleteService(id: string): Promise<void> {
    await apiClient.delete(`/api/services/${id}`);
  }
}
