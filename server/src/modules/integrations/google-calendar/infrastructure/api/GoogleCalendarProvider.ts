import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';
import { GoogleCalendarConfig } from '../../domain/entities/GoogleCalendarConfig';

export interface CreateEventParams {
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  calendarId?: string;
}

export interface IGoogleCalendarProvider {
  scheduleEvent(config: GoogleCalendarConfig, params: CreateEventParams): Promise<string>;
  refreshAccessToken(config: GoogleCalendarConfig): Promise<GoogleCalendarConfig>;
  generateAuthUrl(config?: GoogleCalendarConfig | null, tenantId?: string): string;
  exchangeCodeForTokens(config: GoogleCalendarConfig, code: string): Promise<{ access_token: string; refresh_token: string; expiry_date: number }>;
}

export class GoogleCalendarProvider implements IGoogleCalendarProvider {
  
  private createOAuthClient(config?: GoogleCalendarConfig | null): OAuth2Client {
    // 1. Fallback: Se o cliente tiver chaves próprias, usa elas. Senão, usa as da plataforma.
    const clientId = config?.clientId || process.env.GOOGLE_CLIENT_ID;
    const clientSecret = config?.clientSecret || process.env.GOOGLE_CLIENT_SECRET;
    const redirectUri = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3001/api/calendar/callback';

    if (!clientId || !clientSecret) {
      throw new Error(`Google OAuth Credentials not configured globally or for tenant ${config?.tenantId}`);
    }

    return new google.auth.OAuth2(clientId, clientSecret, redirectUri);
  }

  public generateAuthUrl(config?: GoogleCalendarConfig | null, tenantId?: string): string {
    const oauth2Client = this.createOAuthClient(config);
    const finalTenantId = config?.tenantId || tenantId;
    
    if (!finalTenantId) throw new Error('TenantID é obrigatório para gerar a URL de Auth.');

    return oauth2Client.generateAuthUrl({
      access_type: 'offline',
      prompt: 'consent', // Força a tela de consentimento para garantir o refresh_token
      scope: ['https://www.googleapis.com/auth/calendar.events', 'https://www.googleapis.com/auth/calendar.readonly'],
      state: finalTenantId // Passa o ID da barbearia para resgatá-lo no callback
    });
  }

  public async exchangeCodeForTokens(config: GoogleCalendarConfig, code: string) {
    const oauth2Client = this.createOAuthClient(config);
    const { tokens } = await oauth2Client.getToken(code);
    
    if (!tokens.access_token || !tokens.refresh_token) {
      throw new Error('Falha ao obter tokens completos do Google (certifique-se de que o access_type é offline e o prompt é consent).');
    }
    
    return {
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      expiry_date: tokens.expiry_date || Date.now() + 3600 * 1000,
    };
  }

  async scheduleEvent(config: GoogleCalendarConfig, params: CreateEventParams): Promise<string> {
    console.log(`[GoogleCalendarProvider] Agendando evento '${params.title}' para o Tenant ${config.tenantId}...`);
    
    if (!config.accessToken || !config.refreshToken || !config.expiryDate) {
      throw new Error('Google Calendar Tokens missing for tenant. User must authenticate first.');
    }

    const oauth2Client = this.createOAuthClient(config);
    oauth2Client.setCredentials({
      access_token: config.accessToken,
      refresh_token: config.refreshToken,
      expiry_date: config.expiryDate.getTime()
    });

    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });
    
    const targetCalendarId = params.calendarId || 'primary';
    
    const event = {
      summary: params.title,
      description: params.description || '',
      start: {
        dateTime: params.startTime.toISOString(),
        timeZone: 'America/Sao_Paulo',
      },
      end: {
        dateTime: params.endTime.toISOString(),
        timeZone: 'America/Sao_Paulo',
      },
    };

    try {
      const response = await calendar.events.insert({
        calendarId: targetCalendarId,
        requestBody: event,
      });

      console.log(`[GoogleCalendarProvider] Evento criado com sucesso no calendário: ${targetCalendarId} - ID: ${response.data.id}`);
      return response.data.id || 'unknown_id';
    } catch (error: any) {
      console.error('[GoogleCalendarProvider] Erro ao agendar evento:', error.message);
      throw error;
    }
  }

  async refreshAccessToken(config: GoogleCalendarConfig): Promise<GoogleCalendarConfig> {
    console.log(`[GoogleCalendarProvider] Atualizando token expirado para Tenant ${config.tenantId}...`);
    
    if (!config.refreshToken) {
      throw new Error('No refresh token available to refresh access token.');
    }

    const oauth2Client = this.createOAuthClient(config);
    oauth2Client.setCredentials({
      refresh_token: config.refreshToken,
    });

    const { credentials } = await oauth2Client.refreshAccessToken();
    
    if (credentials.access_token) {
      config.updateTokens(
        credentials.access_token,
        config.refreshToken, // O Google raramente devolve um novo refresh token no flow de refresh
        new Date(credentials.expiry_date || Date.now() + 3600 * 1000)
      );
    }
    
    return config;
  }
}
