import { useState, useEffect, useCallback } from 'react';
import { User, CreateUserData } from '../domain/user.types';
import { FlaskUserRepository } from '../infrastructure/flask-user.repository';

const repository = new FlaskUserRepository();

/**
 * Hook de Aplicação para Gestão de Usuários.
 * Centraliza a lógica de listagem, criação e exclusão.
 */
export function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await repository.getUsers();
      setUsers(data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Erro ao carregar usuários");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const addUser = async (userData: CreateUserData) => {
    try {
      await repository.createUser(userData);
      await fetchUsers(); // Atualiza a lista
    } catch (err: any) {
      throw new Error(err.response?.data?.message || "Erro ao criar usuário");
    }
  };

  const removeUser = async (userId: string) => {
    if (!confirm("Tem certeza que deseja excluir este usuário?")) return;
    try {
      await repository.deleteUser(userId);
      setUsers(prev => prev.filter(u => u.id !== userId));
    } catch (err: any) {
      alert(err.response?.data?.message || "Erro ao excluir usuário");
    }
  };

  return {
    users,
    loading,
    error,
    addUser,
    removeUser,
    refresh: fetchUsers
  };
}
