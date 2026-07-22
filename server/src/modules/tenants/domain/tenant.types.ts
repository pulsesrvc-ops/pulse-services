export interface Tenant {
  id: string;
  name: string;
  created_at?: Date;
}

export interface RegisterTenantDTO {
  companyName: string;
  adminName: string;
  adminUsername: string;
  adminPassword: string;
}

export interface ITenantRepository {
  createTenant(name: string): Promise<Tenant>;
  createTenantAdmin(tenantId: string, adminData: Omit<RegisterTenantDTO, 'companyName'>): Promise<void>;
  checkUsernameExists(username: string): Promise<boolean>;
}
