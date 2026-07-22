/**
 * Definições de domínio para o módulo de Serviços.
 */

export interface Service {
  id: string;
  name: string;
  duration: number; // Em minutos
  price: number;
  category: string;
  isActive: boolean;
}

export interface CreateServiceData {
  name: string;
  duration: number;
  price: number;
  category: string;
}
