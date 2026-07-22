/**
 * Definições de domínio para o módulo de Usuários.
 */

export type UserRole = 'agent' | 'supervisor';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  agentId: string;
  permissions: string[];
}

export interface CreateUserData {
  username: string;
  name: string;
  password?: string;
  role: UserRole;
  permissions: string[];
}
