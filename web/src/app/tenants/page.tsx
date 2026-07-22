"use client"

import React, { useState } from 'react';
import apiClient from '@/shared/lib/api-client';

export default function TenantsPage() {
  
  const [formData, setFormData] = useState({
    companyName: '',
    adminName: '',
    adminUsername: '',
    adminPassword: ''
  });
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsSubmitting(true);

    try {
      const response = await apiClient.post('/api/tenants/register', formData);
      setSuccess(response.data.message || 'Empresa cadastrada com sucesso!');
      
      // Clear form
      setFormData({
        companyName: '',
        adminName: '',
        adminUsername: '',
        adminPassword: ''
      });
      
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Erro ao registrar conta');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-lg pb-xl">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-cyan text-[#0f172a] shadow-xl mb-6">
          <span className="material-symbols-outlined" style={{ fontSize: '32px' }}>domain_add</span>
        </div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight font-display-lg">
          Cadastrar Nova Empresa
        </h2>
        <p className="mt-2 text-sm text-on-surface-variant font-body-sm">
          Crie um novo ambiente isolado para um novo cliente.
        </p>
      </div>

      <div className="bg-surface-container p-8 shadow-2xl rounded-3xl border border-subtle">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="companyName" className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2 font-label-caps">
                Nome da Empresa
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-on-surface-variant">
                  <span className="material-symbols-outlined text-[18px]">business</span>
                </div>
                <input
                  id="companyName"
                  name="companyName"
                  type="text"
                  required
                  value={formData.companyName}
                  onChange={handleChange}
                  className="block w-full pl-10 pr-3 py-3 border border-subtle rounded-xl leading-5 bg-[#1e293b] text-white placeholder-on-surface-variant focus:outline-none focus:ring-1 focus:ring-cyan focus:border-cyan sm:text-sm transition-all"
                  placeholder="Sua Empresa Ltda"
                />
              </div>
            </div>

            <div>
              <label htmlFor="adminName" className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2 font-label-caps">
                Seu Nome Completo
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-on-surface-variant">
                  <span className="material-symbols-outlined text-[18px]">badge</span>
                </div>
                <input
                  id="adminName"
                  name="adminName"
                  type="text"
                  required
                  value={formData.adminName}
                  onChange={handleChange}
                  className="block w-full pl-10 pr-3 py-3 border border-subtle rounded-xl leading-5 bg-[#1e293b] text-white placeholder-on-surface-variant focus:outline-none focus:ring-1 focus:ring-cyan focus:border-cyan sm:text-sm transition-all"
                  placeholder="Nome do Administrador"
                />
              </div>
            </div>

            <div>
              <label htmlFor="adminUsername" className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2 font-label-caps">
                Usuário de Acesso
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-on-surface-variant">
                  <span className="material-symbols-outlined text-[18px]">person</span>
                </div>
                <input
                  id="adminUsername"
                  name="adminUsername"
                  type="text"
                  required
                  value={formData.adminUsername}
                  onChange={handleChange}
                  className="block w-full pl-10 pr-3 py-3 border border-subtle rounded-xl leading-5 bg-[#1e293b] text-white placeholder-on-surface-variant focus:outline-none focus:ring-1 focus:ring-cyan focus:border-cyan sm:text-sm transition-all"
                  placeholder="Ex: admin_empresa"
                />
              </div>
            </div>

            <div>
              <label htmlFor="adminPassword" className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2 font-label-caps">
                Senha
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-on-surface-variant">
                  <span className="material-symbols-outlined text-[18px]">lock</span>
                </div>
                <input
                  id="adminPassword"
                  name="adminPassword"
                  type="password"
                  required
                  value={formData.adminPassword}
                  onChange={handleChange}
                  className="block w-full pl-10 pr-3 py-3 border border-subtle rounded-xl leading-5 bg-[#1e293b] text-white placeholder-on-surface-variant focus:outline-none focus:ring-1 focus:ring-cyan focus:border-cyan sm:text-sm transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {error && (
              <div className="bg-error-container/20 border border-error/50 p-4 rounded-lg flex items-start space-x-3 backdrop-blur-sm">
                <span className="material-symbols-outlined text-error mt-0.5 text-[18px]">error</span>
                <p className="text-sm text-error font-medium">{error}</p>
              </div>
            )}

            {success && (
              <div className="bg-green-500/10 border border-green-500/30 p-4 rounded-lg flex items-start space-x-3 backdrop-blur-sm">
                <span className="material-symbols-outlined text-green-400 mt-0.5 text-[18px]">check_circle</span>
                <p className="text-sm text-green-400 font-medium">{success}</p>
              </div>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full flex justify-center py-3 px-4 rounded-xl shadow-lg text-sm font-bold transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed items-center gap-2"
              >
                {isSubmitting ? (
                  <span className="material-symbols-outlined animate-spin">progress_activity</span>
                ) : (
                  'Cadastrar Empresa'
                )}
              </button>
            </div>
          </form>
        </div>
    </div>
  );
}
