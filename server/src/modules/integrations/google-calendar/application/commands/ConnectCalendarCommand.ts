import { IGoogleCalendarConfigRepository } from '../../domain/repositories/IGoogleCalendarConfigRepository';
import { GoogleCalendarConfig } from '../../domain/entities/GoogleCalendarConfig';
import { IGoogleCalendarProvider } from '../../infrastructure/api/GoogleCalendarProvider';

interface ConnectCalendarDTO {
  tenantId: string;
  code: string; // The OAuth code returned by Google
}

export class ConnectCalendarCommand {
  constructor(
    private configRepo: IGoogleCalendarConfigRepository,
    private calendarProvider: IGoogleCalendarProvider
  ) {}

  async execute(dto: ConnectCalendarDTO): Promise<void> {
    console.log(`[ConnectCalendarCommand] Trocando código OAuth por Tokens para Tenant ${dto.tenantId}`);
    
    // 1. Search for existing config or create a new one (for Plug & Play)
    let config = await this.configRepo.findByTenantId(dto.tenantId);
    
    if (!config) {
      console.log(`[ConnectCalendarCommand] Criando nova configuração para o Tenant ${dto.tenantId}`);
      config = GoogleCalendarConfig.create({ tenantId: dto.tenantId });
    }

    // 2. Exchange OAuth code for tokens using Google API
    // The provider needs the config to get clientId and clientSecret
    const tokens = await this.calendarProvider.exchangeCodeForTokens(config, dto.code);

    // 3. Update the config with new tokens
    config.updateTokens(
      tokens.access_token,
      tokens.refresh_token,
      new Date(tokens.expiry_date)
    );

    // 4. Save to repository
    await this.configRepo.save(config);
    console.log(`[ConnectCalendarCommand] Integração Google Agenda concluída com sucesso para o Tenant ${dto.tenantId}`);
  }
}
