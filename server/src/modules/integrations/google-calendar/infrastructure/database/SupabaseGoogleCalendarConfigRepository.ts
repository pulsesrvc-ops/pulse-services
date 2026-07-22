import { supabase } from '../../../../../lib/supabase';
import { GoogleCalendarConfig } from '../../domain/entities/GoogleCalendarConfig';
import { IGoogleCalendarConfigRepository } from '../../domain/repositories/IGoogleCalendarConfigRepository';

export class SupabaseGoogleCalendarConfigRepository implements IGoogleCalendarConfigRepository {
  async save(config: GoogleCalendarConfig): Promise<void> {
    const { data, error } = await supabase
      .from('google_calendar_configs')
      .upsert({
        tenant_id: config.tenantId,
        client_id: config.clientId || null,
        client_secret: config.clientSecret || null,
        access_token: config.accessToken || null,
        refresh_token: config.refreshToken || null,
        expiry_date: config.expiryDate ? config.expiryDate.toISOString() : null,
        calendar_id: config.calendarId || 'primary',
        updated_at: new Date().toISOString()
      }, { onConflict: 'tenant_id' });

    if (error) {
      console.error('[SupabaseGoogleCalendarConfigRepository] Erro ao salvar config:', error);
      throw new Error('Falha ao salvar configuração do Google Calendar no banco.');
    }
  }

  async findByTenantId(tenantId: string): Promise<GoogleCalendarConfig | null> {
    const { data, error } = await supabase
      .from('google_calendar_configs')
      .select('*')
      .eq('tenant_id', tenantId)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 = Nenhum registro encontrado (Not found)
      console.error('[SupabaseGoogleCalendarConfigRepository] Erro ao buscar config:', error);
      return null;
    }

    if (!data) return null;

    return GoogleCalendarConfig.create({
      tenantId: data.tenant_id,
      clientId: data.client_id,
      clientSecret: data.client_secret,
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiryDate: data.expiry_date ? new Date(data.expiry_date) : undefined,
      calendarId: data.calendar_id
    }, data.id);
  }

  async deleteByTenantId(tenantId: string): Promise<void> {
    const { error } = await supabase
      .from('google_calendar_configs')
      .delete()
      .eq('tenant_id', tenantId);

    if (error) {
      console.error('[SupabaseGoogleCalendarConfigRepository] Erro ao deletar config:', error);
      throw new Error('Falha ao deletar configuração do Google Calendar.');
    }
  }
}
