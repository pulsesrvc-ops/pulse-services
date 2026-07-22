import { GoogleCalendarConfig } from '../entities/GoogleCalendarConfig';

export interface IGoogleCalendarConfigRepository {
  findByTenantId(tenantId: string): Promise<GoogleCalendarConfig | null>;
  save(config: GoogleCalendarConfig): Promise<void>;
  deleteByTenantId(tenantId: string): Promise<void>;
}
