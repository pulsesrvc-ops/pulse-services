import { Entity } from '../../../../shared/core/Entity';

interface AppointmentProps {
  tenantId: string;
  providerId: string;
  clientName?: string;
  clientPhone: string;
  serviceName?: string;
  startTime: Date;
  endTime: Date;
  status: 'SCHEDULED' | 'CANCELED' | 'COMPLETED';
  externalEventId?: string; // ID from Google Calendar
}

export class Appointment extends Entity<AppointmentProps> {
  private constructor(props: AppointmentProps, id?: string) {
    super(props, id);
  }

  public static create(props: AppointmentProps, id?: string): Appointment {
    return new Appointment(props, id);
  }

  get tenantId() { return this.props.tenantId; }
  get providerId() { return this.props.providerId; }
  get clientName() { return this.props.clientName; }
  get clientPhone() { return this.props.clientPhone; }
  get serviceName() { return this.props.serviceName; }
  get startTime() { return this.props.startTime; }
  get endTime() { return this.props.endTime; }
  get status() { return this.props.status; }
  get externalEventId() { return this.props.externalEventId; }

  public cancel(): void {
    this.props.status = 'CANCELED';
  }

  public complete(): void {
    this.props.status = 'COMPLETED';
  }

  public setExternalEventId(id: string): void {
    this.props.externalEventId = id;
  }
}
