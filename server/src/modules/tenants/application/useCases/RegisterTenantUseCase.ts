import bcrypt from 'bcryptjs';
import { ITenantRepository, RegisterTenantDTO } from '../../domain/tenant.types';

export class RegisterTenantUseCase {
  constructor(private readonly repository: ITenantRepository) {}

  async execute(dto: RegisterTenantDTO) {
    if (!dto.companyName || !dto.adminName || !dto.adminUsername || !dto.adminPassword) {
      throw new Error('Todos os campos são obrigatórios.');
    }

    // 1. Check if username is already taken globally
    const usernameExists = await this.repository.checkUsernameExists(dto.adminUsername);
    if (usernameExists) {
      throw new Error('Este nome de usuário já está em uso.');
    }

    // 2. Create the tenant
    const newTenant = await this.repository.createTenant(dto.companyName);

    // 3. Hash the admin password
    const hashedPassword = await bcrypt.hash(dto.adminPassword, 12);

    // 4. Create the tenant admin
    await this.repository.createTenantAdmin(newTenant.id, {
      adminName: dto.adminName,
      adminUsername: dto.adminUsername,
      adminPassword: hashedPassword
    });

    return { tenantId: newTenant.id, message: 'Conta criada com sucesso!' };
  }
}
