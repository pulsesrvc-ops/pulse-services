import { Appointment } from '../entities/Appointment';

export interface IAppointmentRepository {
  save(appointment: Appointment): Promise<void>;
  findById(id: string): Promise<Appointment | null>;
  findByTenantId(tenantId: string, timeMin?: Date, timeMax?: Date): Promise<Appointment[]>;
  findByProviderId(providerId: string, timeMin?: Date, timeMax?: Date): Promise<Appointment[]>;
  delete(id: string): Promise<void>;
}
