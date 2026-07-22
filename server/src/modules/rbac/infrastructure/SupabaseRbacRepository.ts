import { supabase } from '../../../lib/supabase';

export class SupabaseRbacRepository {
  async listRoles(tenantId: string) {
    const { data, error } = await supabase
      .from('rbac_roles')
      .select('*')
      .eq('tenant_id', tenantId)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return data || [];
  }

  async createRole(tenantId: string, name: string, description: string) {
    const { data, error } = await supabase
      .from('rbac_roles')
      .insert({ tenant_id: tenantId, name, description })
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  async deleteRole(tenantId: string, roleId: string) {
    const { error } = await supabase
      .from('rbac_roles')
      .delete()
      .eq('id', roleId)
      .eq('tenant_id', tenantId);

    if (error) throw new Error(error.message);
  }

  async listPermissions() {
    const { data, error } = await supabase
      .from('rbac_permissions')
      .select('*')
      .order('module', { ascending: true });

    if (error) throw new Error(error.message);
    return data || [];
  }

  async getRolePermissions(roleId: string) {
    const { data, error } = await supabase
      .from('rbac_role_permissions')
      .select('permission_id')
      .eq('role_id', roleId);

    if (error) throw new Error(error.message);
    return data ? data.map((rp: any) => rp.permission_id) : [];
  }

  async setRolePermissions(roleId: string, permissionIds: string[]) {
    // 1. Delete all current permissions for this role
    await supabase.from('rbac_role_permissions').delete().eq('role_id', roleId);
    
    // 2. Insert new permissions if any
    if (permissionIds.length > 0) {
      const inserts = permissionIds.map(pid => ({
        role_id: roleId,
        permission_id: pid
      }));
      const { error } = await supabase.from('rbac_role_permissions').insert(inserts);
      if (error) throw new Error(error.message);
    }
  }

  async getUserPermissionsAndRoles(tenantId: string, userId: string) {
    // Get user roles
    const { data: rolesData, error: rolesError } = await supabase
      .from('rbac_user_roles')
      .select('role_id')
      .eq('user_id', userId)
      .eq('tenant_id', tenantId);
    
    if (rolesError) throw new Error(rolesError.message);
    const roleIds = rolesData ? rolesData.map((r: any) => r.role_id) : [];

    // Get user custom permissions
    const { data: permsData, error: permsError } = await supabase
      .from('rbac_user_permissions')
      .select('permission_id')
      .eq('user_id', userId)
      .eq('tenant_id', tenantId);

    if (permsError) throw new Error(permsError.message);
    const customPermissionIds = permsData ? permsData.map((p: any) => p.permission_id) : [];

    return { roleIds, customPermissionIds };
  }

  async setUserRoles(tenantId: string, userId: string, roleIds: string[]) {
    await supabase
      .from('rbac_user_roles')
      .delete()
      .eq('user_id', userId)
      .eq('tenant_id', tenantId);

    if (roleIds.length > 0) {
      const inserts = roleIds.map(rid => ({
        user_id: userId,
        role_id: rid,
        tenant_id: tenantId
      }));
      const { error } = await supabase.from('rbac_user_roles').insert(inserts);
      if (error) throw new Error(error.message);
    }
  }

  async setUserCustomPermissions(tenantId: string, userId: string, permissionIds: string[]) {
    await supabase
      .from('rbac_user_permissions')
      .delete()
      .eq('user_id', userId)
      .eq('tenant_id', tenantId);

    if (permissionIds.length > 0) {
      const inserts = permissionIds.map(pid => ({
        user_id: userId,
        permission_id: pid,
        tenant_id: tenantId
      }));
      const { error } = await supabase.from('rbac_user_permissions').insert(inserts);
      if (error) throw new Error(error.message);
    }
  }

  async userHasPermission(tenantId: string, userId: string, permissionName: string): Promise<boolean> {
    // Get permission ID by name
    const { data: perm, error: permError } = await supabase
      .from('rbac_permissions')
      .select('id')
      .eq('name', permissionName)
      .single();
    if (permError || !perm) return false;
    const permissionId = perm.id;

    // Check if user has it directly
    const { data: userPerm } = await supabase
      .from('rbac_user_permissions')
      .select('permission_id')
      .eq('user_id', userId)
      .eq('tenant_id', tenantId)
      .eq('permission_id', permissionId)
      .single();
    if (userPerm) return true;

    // Check if user has it via roles
    const { data: rolesData } = await supabase
      .from('rbac_user_roles')
      .select('role_id')
      .eq('user_id', userId)
      .eq('tenant_id', tenantId);
    
    if (!rolesData || rolesData.length === 0) return false;
    const roleIds = rolesData.map((r: any) => r.role_id);

    const { data: rolePermData } = await supabase
      .from('rbac_role_permissions')
      .select('permission_id')
      .in('role_id', roleIds)
      .eq('permission_id', permissionId)
      .limit(1);

    return rolePermData && rolePermData.length > 0;
  }

  async getUserPermissionNames(tenantId: string, userId: string): Promise<string[]> {
    const { roleIds, customPermissionIds } = await this.getUserPermissionsAndRoles(tenantId, userId);
    const allPermissionIds = new Set(customPermissionIds);

    if (roleIds.length > 0) {
      const { data: rolePermData } = await supabase
        .from('rbac_role_permissions')
        .select('permission_id')
        .in('role_id', roleIds);

      if (rolePermData) {
        rolePermData.forEach((rp: any) => allPermissionIds.add(rp.permission_id));
      }
    }

    if (allPermissionIds.size === 0) return [];

    const { data: perms } = await supabase
      .from('rbac_permissions')
      .select('name')
      .in('id', Array.from(allPermissionIds));

    return perms ? perms.map((p: any) => p.name) : [];
  }
}
