import { useState } from 'react';
import { FlowApiRepository } from '../infrastructure/flow-api.repository';

const repository = new FlowApiRepository();

export function useFlows() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const wrap = async <T>(fn: () => Promise<T>): Promise<T> => {
    setLoading(true);
    setError(null);
    try {
      return await fn();
    } catch (err: any) {
      const msg = err?.response?.data?.message || err.message || 'Erro desconhecido';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const listFlows  = () => wrap(async () => {
    const data = await repository.listFlows();
    return Array.isArray(data) ? data : [];
  });
  const fetchFlow  = (id: string) => wrap(() => repository.getFlow(id));
  const createFlow = (name: string) => wrap(() => repository.createFlow(name));
  const saveFlow   = (id: string, flowData: any) => wrap(() => repository.saveFlow(id, flowData));
  const activateFlow = (id: string) => wrap(() => repository.activateFlow(id));
  const deleteFlow   = (id: string) => wrap(() => repository.deleteFlow(id));

  return { listFlows, fetchFlow, createFlow, saveFlow, activateFlow, deleteFlow, loading, error };
}
