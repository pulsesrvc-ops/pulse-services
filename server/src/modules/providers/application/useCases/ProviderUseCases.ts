import bcrypt from 'bcryptjs';
import { SupabaseProviderRepository } from '../../infrastructure/SupabaseProviderRepository';

export class ProviderUseCases {
  private repo = new SupabaseProviderRepository();

  async listProviders(tenantId: string) {
    return await this.repo.listProviders(tenantId);
  }

  async uploadPhoto(base64: string, mimeType: string, fileName: string) {
    if (!base64 || !fileName) {
      throw new Error('base64 e fileName são obrigatórios.');
    }
    const url = await this.repo.uploadPhoto(base64, mimeType, fileName);
    return { url };
  }

  async createProvider(tenantId: string, data: any) {
    console.log('CREATE PROVIDER PAYLOAD:', data);
    require('fs').writeFileSync('payload.log', JSON.stringify(data, null, 2));

    if (data.rbacRoleId && (!data.username || !data.password)) {
      throw new Error('Para definir um Perfil de Acesso, você deve preencher o Usuário e a Senha obrigatoriamente.');
    }

    const provider = await this.repo.createProvider(tenantId, data);

    if (data.username && data.password && data.rbacRoleId) {
      const hashedPassword = await bcrypt.hash(data.password, 12);
      
      const user = await this.repo.createUserForProvider(tenantId, provider.id, {
        username: data.username,
        password: hashedPassword,
        name: data.name
      });
      
      await this.repo.setRbacRoleForUser(tenantId, user.id, data.rbacRoleId, false);
    }

    return provider;
  }

  async updateProvider(tenantId: string, id: string, data: any) {
    if (data.rbacRoleId && !data.username) {
      throw new Error('Para definir um Perfil de Acesso, você deve preencher o Usuário.');
    }

    const provider = await this.repo.updateProvider(tenantId, id, data);

    if (data.username && data.rbacRoleId) {
      const existingUser = await this.repo.getProviderUser(tenantId, id);

      if (existingUser) {
        await this.repo.setRbacRoleForUser(tenantId, existingUser.id, data.rbacRoleId, true);
          
        if (data.password) {
           const hashedPassword = await bcrypt.hash(data.password, 12);
           await this.repo.updateProviderUser(tenantId, existingUser.id, { password: hashedPassword, username: data.username });
        } else {
           await this.repo.updateProviderUser(tenantId, existingUser.id, { username: data.username });
        }
      } else if (data.password) {
        const hashedPassword = await bcrypt.hash(data.password, 12);
        const newUser = await this.repo.createUserForProvider(tenantId, id, {
          username: data.username,
          password: hashedPassword,
          name: data.name
        });

        await this.repo.setRbacRoleForUser(tenantId, newUser.id, data.rbacRoleId, false);
      }
    }

    return provider;
  }

  async deleteProvider(tenantId: string, id: string) {
    await this.repo.deleteProvider(tenantId, id);
    return { success: true };
  }
}
