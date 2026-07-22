export interface User {
  agentId: string;
  name: string;
  role: 'agent' | 'supervisor';
  permissions?: string[];
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}
