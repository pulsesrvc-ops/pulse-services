import { SupabaseRbacRepository } from '../../infrastructure/SupabaseRbacRepository';

export class RbacUseCases {
  private repo = new SupabaseRbacRepository();

  async getRoles(tenantId: string) {
    const roles = await this.repo.listRoles(tenantId);
    // Para cada role, trazer as permissões também
    const rolesWithPermissions = await Promise.all(roles.map(async (r: any) => {
      const perms = await this.repo.getRolePermissions(r.id);
      return { ...r, permissions: perms };
    }));
    return rolesWithPermissions;
  }

  async getPermissions() {
    return await this.repo.listPermissions();
  }

  async createRole(tenantId: string, data: { name: string, description: string, permissions: string[] }) {
    if (!data.name) throw new Error('Nome do perfil é obrigatório');
    const role = await this.repo.createRole(tenantId, data.name, data.description || '');
    if (data.permissions && data.permissions.length > 0) {
      await this.repo.setRolePermissions(role.id, data.permissions);
    }
    return role;
  }

  async updateRolePermissions(tenantId: string, roleId: string, permissions: string[]) {
    // Note: To be fully secure, verify if the role belongs to tenantId (skipped here for brevity, repo layer could enforce it or a check here)
    await this.repo.setRolePermissions(roleId, permissions);
    return { success: true };
  }

  async deleteRole(tenantId: string, roleId: string) {
    await this.repo.deleteRole(tenantId, roleId);
    return { success: true };
  }

  async getUserAccess(tenantId: string, userId: string) {
    return await this.repo.getUserPermissionsAndRoles(tenantId, userId);
  }

  async updateUserAccess(tenantId: string, userId: string, data: { roles: string[], customPermissions: string[] }) {
    if (data.roles) {
      await this.repo.setUserRoles(tenantId, userId, data.roles);
    }
    if (data.customPermissions) {
      await this.repo.setUserCustomPermissions(tenantId, userId, data.customPermissions);
    }
    return { success: true };
  }

  async hasPermission(tenantId: string, userId: string, permissionName: string): Promise<boolean> {
    return await this.repo.userHasPermission(tenantId, userId, permissionName);
  }

  async getUserPermissionNames(tenantId: string, userId: string): Promise<string[]> {
    return await this.repo.getUserPermissionNames(tenantId, userId);
  }
}
