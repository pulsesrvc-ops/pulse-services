import { useState, useEffect, useCallback } from 'react';
import { Service, CreateServiceData } from '../domain/service.types';
import { FlaskServiceRepository } from '../infrastructure/flask-service.repository';

const repository = new FlaskServiceRepository();

export function useServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchServices = useCallback(async () => {
    setLoading(true);
    try {
      const data = await repository.getServices();
      setServices(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao carregar serviços');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const addService = async (data: CreateServiceData) => {
    try {
      await repository.createService(data);
      await fetchServices();
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Erro ao criar serviço');
    }
  };

  const removeService = async (id: string) => {
    if (!confirm('Deseja realmente remover este serviço?')) return;
    try {
      await repository.deleteService(id);
      setServices(prev => prev.filter(s => s.id !== id));
    } catch (err: any) {
      alert(err.response?.data?.message || 'Erro ao remover serviço');
    }
  };

  return { services, loading, error, addService, removeService, refresh: fetchServices };
}
