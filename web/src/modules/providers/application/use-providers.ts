import { useState, useEffect, useCallback } from 'react';
import { Provider, CreateProviderData } from '../domain/provider.types';
import { FlaskProviderRepository } from '../infrastructure/flask-provider.repository';

const repository = new FlaskProviderRepository();

export function useProviders() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProviders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await repository.getProviders();
      setProviders(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao carregar prestadores');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProviders();
  }, [fetchProviders]);

  const addProvider = async (data: CreateProviderData) => {
    try {
      await repository.createProvider(data);
      await fetchProviders();
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Erro ao criar prestador');
    }
  };

  const updateProvider = async (id: string, data: Partial<CreateProviderData>) => {
    try {
      await repository.updateProvider(id, data);
      await fetchProviders();
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Erro ao atualizar prestador');
    }
  };

  const removeProvider = async (id: string) => {
    if (!confirm('Deseja realmente remover este prestador?')) return;
    try {
      await repository.deleteProvider(id);
      setProviders(prev => prev.filter(p => p.id !== id));
    } catch (err: any) {
      alert(err.response?.data?.message || 'Erro ao remover prestador');
    }
  };

  return { providers, loading, error, addProvider, updateProvider, removeProvider, refresh: fetchProviders };
}
