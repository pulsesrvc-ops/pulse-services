/**
 * Definições de domínio para o módulo de Prestadores.
 */

export interface WorkHours {
  start: string; // Ex: "09:00"
  end: string;   // Ex: "18:00"
  enabled: boolean;
}

export interface WeeklySchedule {
  monday: WorkHours;
  tuesday: WorkHours;
  wednesday: WorkHours;
  thursday: WorkHours;
  friday: WorkHours;
  saturday: WorkHours;
  sunday: WorkHours;
}

export interface Provider {
  id: string;
  name: string;
  role: string; // Ex: "Barbeiro", "Manicure"
  calendarId: string;
  serviceIds: string[];
  schedule: WeeklySchedule;
  isActive: boolean;
  photoUrl?: string;
  rbacRoleId?: string;
  username?: string;
}

export interface CreateProviderData {
  name: string;
  role: string;
  calendarId?: string;
  serviceIds: string[];
  photoUrl?: string;
  rbacRoleId?: string;
  username?: string;
  password?: string;
}
