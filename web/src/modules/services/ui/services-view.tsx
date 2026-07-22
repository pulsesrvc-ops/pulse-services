"use client"

import React, { useState } from 'react';
import { useServices } from '../application/use-services';
import { 
  Scissors, Trash2, Clock, DollarSign,
  Plus, Check, X, Loader2
} from 'lucide-react';

export function ServicesView() {
  const { services, loading, addService, removeService } = useServices();
  const [showAddForm, setShowAddForm] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    duration: 30,
    price: 0,
    category: 'Geral'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addService(formData);
      setShowAddForm(false);
      setFormData({ name: '', duration: 30, price: 0, category: 'Geral' });
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading && services.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-4" />
        <p className="text-gray-500">Carregando serviços...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800">Catálogo de Serviços</h2>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-blue-700 transition-all"
        >
          {showAddForm ? <X size={18} /> : <Plus size={18} />}
          <span>{showAddForm ? 'Cancelar' : 'Novo Serviço'}</span>
        </button>
      </div>

      {showAddForm && (
        <div className="bg-white p-6 rounded-2xl border border-blue-100 shadow-xl animate-in fade-in slide-in-from-top-2">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Nome do Serviço</label>
              <input 
                type="text" required placeholder="Ex: Corte de Cabelo"
                className="w-full px-4 py-2 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-400 outline-none"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Duração (Minutos)</label>
              <input 
                type="number" required
                className="w-full px-4 py-2 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-400 outline-none"
                value={formData.duration}
                onChange={e => setFormData({...formData, duration: parseInt(e.target.value)})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Preço (R$)</label>
              <input 
                type="number" required
                className="w-full px-4 py-2 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-400 outline-none"
                value={formData.price}
                onChange={e => setFormData({...formData, price: parseFloat(e.target.value)})}
              />
            </div>
            <button type="submit" className="bg-green-600 text-white py-2 rounded-xl font-bold shadow-md hover:bg-green-700 transition-all flex items-center justify-center space-x-2">
              <Check size={18} />
              <span>Salvar</span>
            </button>
          </form>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-xs font-bold text-gray-400 uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4">Serviço</th>
              <th className="px-6 py-4">Duração</th>
              <th className="px-6 py-4">Preço</th>
              <th className="px-6 py-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {services.map(service => (
              <tr key={service.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center space-x-3">
                    <Scissors size={16} className="text-blue-500" />
                    <span className="font-bold text-gray-700">{service.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  <div className="flex items-center">
                    <Clock size={14} className="mr-2 text-gray-400" />
                    {service.duration} min
                  </div>
                </td>
                <td className="px-6 py-4 text-sm font-bold text-green-600">
                  R$ {service.price.toFixed(2)}
                </td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => removeService(service.id)} className="text-gray-400 hover:text-red-500 p-1">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {services.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-gray-400 italic">
                  Nenhum serviço cadastrado ainda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
