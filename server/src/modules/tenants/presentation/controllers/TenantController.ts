import { SupabaseTenantRepository } from '../../infrastructure/SupabaseTenantRepository';
import { RegisterTenantUseCase } from '../../application/useCases/RegisterTenantUseCase';

export class TenantController {
  private registerUseCase: RegisterTenantUseCase;

  constructor() {
    const repository = new SupabaseTenantRepository();
    this.registerUseCase = new RegisterTenantUseCase(repository);
  }

  async register(request: { body: any }) {
    try {
      const result = await this.registerUseCase.execute(request.body);
      return { statusCode: 201, data: result };
    } catch (error: any) {
      return { statusCode: 400, data: { message: error.message } };
    }
  }
}
