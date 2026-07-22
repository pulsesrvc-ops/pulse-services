import { createClient } from '@supabase/supabase-js';
import { ITenantRepository, RegisterTenantDTO, Tenant } from '../domain/tenant.types';
import dotenv from 'dotenv';
import crypto from 'crypto';

dotenv.config({ path: '.env' });

const supabaseUrl = process.env.SUPABASE_URL || '';
// MUST use Service Role to bypass RLS for initial creation
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || '';

const supabase = createClient(supabaseUrl, supabaseKey);

export class SupabaseTenantRepository implements ITenantRepository {
  async createTenant(name: string): Promise<Tenant> {
    const id = crypto.randomUUID();
    const { data, error } = await supabase
      .from('tenants')
      .insert({ id, name })
      .select()
      .single();

    if (error) {
      throw new Error(`Erro ao criar tenant: ${error.message}`);
    }

    return data as Tenant;
  }

  async checkUsernameExists(username: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('users')
      .select('id')
      .eq('username', username)
      .maybeSingle();

    if (error) {
      throw new Error(`Erro ao verificar usuário: ${error.message}`);
    }

    return !!data;
  }

  async createTenantAdmin(tenantId: string, adminData: Omit<RegisterTenantDTO, 'companyName'>): Promise<void> {
    const { data, error } = await supabase
      .from('users')
      .insert({
        tenant_id: tenantId,
        name: adminData.adminName,
        username: adminData.adminUsername,
        password: adminData.adminPassword, // Já virá em hash do UseCase
        role: 'supervisor',
        permissions: ['*']
      });

    if (error) {
      throw new Error(`Erro ao criar admin do tenant: ${error.message}`);
    }
  }
}
