import { RbacUseCases } from '../../modules/rbac/application/useCases/RbacUseCases';

export interface HttpRequest {
  tenantId: string;
  body?: any;
  params?: any;
  query?: any;
}

export class RbacController {
  private useCases = new RbacUseCases();

  async getRoles(req: HttpRequest) {
    try {
      const roles = await this.useCases.getRoles(req.tenantId);
      return { statusCode: 200, data: roles };
    } catch (error: any) {
      return { statusCode: 500, data: { message: error.message } };
    }
  }

  async getPermissions(req: HttpRequest) {
    try {
      const perms = await this.useCases.getPermissions();
      return { statusCode: 200, data: perms };
    } catch (error: any) {
      return { statusCode: 500, data: { message: error.message } };
    }
  }

  async createRole(req: HttpRequest) {
    try {
      const role = await this.useCases.createRole(req.tenantId, req.body);
      return { statusCode: 201, data: role };
    } catch (error: any) {
      return { statusCode: 400, data: { message: error.message } };
    }
  }

  async updateRolePermissions(req: HttpRequest) {
    try {
      const { roleId } = req.params;
      const { permissions } = req.body;
      const result = await this.useCases.updateRolePermissions(req.tenantId, roleId, permissions);
      return { statusCode: 200, data: result };
    } catch (error: any) {
      return { statusCode: 400, data: { message: error.message } };
    }
  }

  async deleteRole(req: HttpRequest) {
    try {
      const { roleId } = req.params;
      await this.useCases.deleteRole(req.tenantId, roleId);
      return { statusCode: 200, data: { message: 'Perfil removido' } };
    } catch (error: any) {
      return { statusCode: 500, data: { message: error.message } };
    }
  }

  async getUserAccess(req: HttpRequest) {
    try {
      const { userId } = req.params;
      const data = await this.useCases.getUserAccess(req.tenantId, userId);
      return { statusCode: 200, data };
    } catch (error: any) {
      return { statusCode: 500, data: { message: error.message } };
    }
  }

  async updateUserAccess(req: HttpRequest) {
    try {
      const { userId } = req.params;
      const result = await this.useCases.updateUserAccess(req.tenantId, userId, req.body);
      return { statusCode: 200, data: result };
    } catch (error: any) {
      return { statusCode: 400, data: { message: error.message } };
    }
  }
}
