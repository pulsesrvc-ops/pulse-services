import apiClient from "@/shared/lib/api-client";
import { User, CreateUserData } from "../domain/user.types";

/**
 * Repositório de Usuários consumindo a API Flask.
 * Camada de Infrastructure (DDD).
 */
export class FlaskUserRepository {
  async getUsers(): Promise<User[]> {
    const response = await apiClient.get('/api/users');
    return response.data.map((u: any) => ({
      id: u.id || u._id,
      username: u.username,
      name: u.name,
      role: u.role,
      agentId: u.agentId,
      permissions: u.permissions || []
    }));
  }

  async createUser(userData: CreateUserData): Promise<void> {
    await apiClient.post('/api/users/create', userData);
  }

  async deleteUser(userId: string): Promise<void> {
    await apiClient.delete(`/api/users/${userId}`);
  }
}
