import { ProviderUseCases } from '../../modules/providers/application/useCases/ProviderUseCases';

export class ProvidersController {
  private useCases = new ProviderUseCases();

  async uploadPhoto(req: { tenantId: string, body: any }) {
    try {
      const data = await this.useCases.uploadPhoto(req.body.base64, req.body.mimeType, req.body.fileName);
      return { statusCode: 200, data };
    } catch (e: any) {
      return { statusCode: 500, data: { message: e.message } };
    }
  }

  async listProviders(req: { tenantId: string }) {
    try {
      const data = await this.useCases.listProviders(req.tenantId);
      return { statusCode: 200, data };
    } catch (e: any) {
      return { statusCode: 500, data: { message: e.message } };
    }
  }

  async createProvider(req: { tenantId: string, body: any }) {
    try {
      const data = await this.useCases.createProvider(req.tenantId, req.body);
      return { statusCode: 201, data };
    } catch (e: any) {
      return { statusCode: 500, data: { message: e.message } };
    }
  }

  async updateProvider(req: { tenantId: string, params: any, body: any }) {
    try {
      const data = await this.useCases.updateProvider(req.tenantId, req.params.id, req.body);
      return { statusCode: 200, data };
    } catch (e: any) {
      return { statusCode: 500, data: { message: e.message } };
    }
  }

  async deleteProvider(req: { tenantId: string, params: any }) {
    try {
      const data = await this.useCases.deleteProvider(req.tenantId, req.params.id);
      return { statusCode: 204, data };
    } catch (e: any) {
      return { statusCode: 500, data: { message: e.message } };
    }
  }
}
