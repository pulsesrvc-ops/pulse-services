import { Entity } from '../../../../../shared/core/Entity';

interface GoogleCalendarConfigProps {
  tenantId: string;
  clientId?: string | null;
  clientSecret?: string | null;
  accessToken?: string | null;
  refreshToken?: string | null;
  expiryDate?: Date | null;
  calendarId?: string | null;
}

export class GoogleCalendarConfig extends Entity<GoogleCalendarConfigProps> {
  private constructor(props: GoogleCalendarConfigProps, id?: string) {
    super(props, id);
  }

  public static create(props: GoogleCalendarConfigProps, id?: string): GoogleCalendarConfig {
    return new GoogleCalendarConfig(props, id);
  }

  get tenantId() { return this.props.tenantId; }
  get clientId() { return this.props.clientId; }
  get clientSecret() { return this.props.clientSecret; }
  get accessToken() { return this.props.accessToken; }
  get refreshToken() { return this.props.refreshToken; }
  get expiryDate() { return this.props.expiryDate; }
  get calendarId() { return this.props.calendarId; }

  public updateCredentials(clientId: string, clientSecret: string): void {
    this.props.clientId = clientId;
    this.props.clientSecret = clientSecret;
  }

  public updateTokens(accessToken: string, refreshToken: string, expiryDate: Date): void {
    this.props.accessToken = accessToken;
    this.props.refreshToken = refreshToken;
    this.props.expiryDate = expiryDate;
  }

  public isExpired(): boolean {
    if (!this.props.expiryDate) return true;
    // Adiciona uma margem de segurança de 5 minutos
    const now = new Date();
    const expiry = new Date(this.props.expiryDate.getTime() - 5 * 60000);
    return now >= expiry;
  }
}
