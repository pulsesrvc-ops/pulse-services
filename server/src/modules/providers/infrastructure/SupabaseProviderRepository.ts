import { supabase } from '../../../lib/supabase';

export class SupabaseProviderRepository {
  async uploadPhoto(base64: string, mimeType: string, fileName: string) {
    const buffer = Buffer.from(base64, 'base64');
    const path = `${Date.now()}-${fileName}`;

    const { data, error } = await supabase.storage
      .from('provider-photos')
      .upload(path, buffer, {
        contentType: mimeType || 'image/jpeg',
        upsert: true,
      });

    if (error) throw new Error('Erro no upload: ' + error.message);

    const { data: urlData } = supabase.storage
      .from('provider-photos')
      .getPublicUrl(data.path);

    return urlData.publicUrl;
  }

  async listProviders(tenantId: string) {
    const { data, error } = await supabase
      .from('providers')
      .select('*, users(id, username, rbac_user_roles(role_id))')
      .eq('tenant_id', tenantId)
      .eq('is_active', true);

    if (error) throw new Error(error.message);

    const photoPaths = (data || [])
      .map((p: any) => {
        if (!p.photo_url) return null;
        const match = p.photo_url.match(/provider-photos\/(.+)$/);
        return match ? match[1] : null;
      })
      .filter(Boolean) as string[];

    let signedUrlMap: Record<string, string> = {};
    if (photoPaths.length > 0) {
      const { data: signedData } = await supabase.storage
        .from('provider-photos')
        .createSignedUrls(photoPaths, 3600 * 24); 

      if (signedData) {
        signedData.forEach((item: any) => {
          if (item.signedUrl) signedUrlMap[item.path] = item.signedUrl;
        });
      }
    }

    return (data || []).map((p: any) => {
      let photoUrl = p.photo_url;
      if (p.photo_url) {
        const match = p.photo_url.match(/provider-photos\/(.+)$/);
        if (match && signedUrlMap[match[1]]) {
          photoUrl = signedUrlMap[match[1]];
        }
      }
      let rbacRoleId = '';
      let username = '';
      if (p.users && p.users.length > 0) {
        username = p.users[0].username || '';
        if (p.users[0].rbac_user_roles && p.users[0].rbac_user_roles.length > 0) {
          rbacRoleId = p.users[0].rbac_user_roles[0].role_id || '';
        }
      }

      return {
        id: p.id,
        name: p.name,
        role: p.role,
        calendarId: p.calendar_id,
        serviceIds: p.service_ids,
        schedule: p.schedule,
        isActive: p.is_active,
        photoUrl,
        createdAt: p.created_at,
        username,
        rbacRoleId
      };
    });
  }

  async createProvider(tenantId: string, providerData: any) {
    const { data, error } = await supabase
      .from('providers')
      .insert({
        tenant_id: tenantId,
        name: providerData.name,
        role: providerData.role || 'Agente',
        service_ids: providerData.serviceIds || [],
        schedule: providerData.schedule || {},
        photo_url: providerData.photoUrl || null,
        is_active: true
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  async updateProvider(tenantId: string, id: string, providerData: any) {
    const updatePayload: any = {
      name: providerData.name,
      role: providerData.role,
      service_ids: providerData.serviceIds,
      schedule: providerData.schedule
    };
    if (providerData.photoUrl !== undefined) {
      updatePayload.photo_url = providerData.photoUrl;
    }

    const { data, error } = await supabase
      .from('providers')
      .update(updatePayload)
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  async deleteProvider(tenantId: string, id: string) {
    const { error } = await supabase
      .from('providers')
      .delete()
      .eq('id', id)
      .eq('tenant_id', tenantId);

    if (error) throw new Error(error.message);
  }

  async createUserForProvider(tenantId: string, providerId: string, userData: any) {
    const { data: user, error } = await supabase
      .from('users')
      .insert({
        tenant_id: tenantId,
        provider_id: providerId,
        username: userData.username,
        password: userData.password,
        name: userData.name,
        role: 'agent',
        agent_id: (userData.name || '').toUpperCase()
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return user;
  }

  async getProviderUser(tenantId: string, providerId: string) {
    const { data, error } = await supabase
      .from('users')
      .select('id')
      .eq('provider_id', providerId)
      .eq('tenant_id', tenantId)
      .single();
    
    if (error && error.code !== 'PGRST116') throw new Error(error.message);
    return data || null;
  }

  async updateProviderUser(tenantId: string, userId: string, updateData: any) {
    const { error } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', userId)
      .eq('tenant_id', tenantId);

    if (error) throw new Error(error.message);
  }

  async setRbacRoleForUser(tenantId: string, userId: string, roleId: string, update: boolean = false) {
    if (update) {
      const { error } = await supabase
        .from('rbac_user_roles')
        .update({ role_id: roleId })
        .eq('user_id', userId)
        .eq('tenant_id', tenantId);
      if (error) throw new Error(error.message);
    } else {
      const { error } = await supabase
        .from('rbac_user_roles')
        .insert({
          tenant_id: tenantId,
          user_id: userId,
          role_id: roleId
        });
      if (error) throw new Error(error.message);
    }
  }
}
