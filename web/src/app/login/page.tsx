"use client"

import React, { useState } from 'react';
import { useAuth } from '@/modules/auth/application/use-auth';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await login(username, password);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-1 w-full min-h-screen bg-[#0f172a] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-[448px] text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-cyan text-[#0f172a] shadow-xl mb-6">
          <span className="material-symbols-outlined" style={{ fontSize: '32px' }}>headset_mic</span>
        </div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight font-display-lg">
          Acesso ao Sistema
        </h2>
        <p className="mt-2 text-sm text-on-surface-variant font-body-sm">
          Gerencie seus atendimentos de forma inteligente.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-[448px] px-4 sm:px-0">
        <div className="bg-surface-container py-8 px-6 shadow-2xl rounded-3xl border border-subtle">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="username" className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2 font-label-caps">
                Usuário
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-on-surface-variant">
                  <span className="material-symbols-outlined text-[18px]">person</span>
                </div>
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-subtle rounded-xl leading-5 bg-[#1e293b] text-white placeholder-on-surface-variant focus:outline-none focus:ring-1 focus:ring-cyan focus:border-cyan sm:text-sm transition-all"
                  placeholder="Seu usuário"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2 font-label-caps">
                Senha
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-on-surface-variant">
                  <span className="material-symbols-outlined text-[18px]">lock</span>
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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

            <div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full flex justify-center py-3 px-4 rounded-xl shadow-lg text-sm font-bold transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed items-center gap-2"
              >
                {isSubmitting ? (
                  <span className="material-symbols-outlined animate-spin">progress_activity</span>
                ) : (
                  'Entrar no Sistema'
                )}
              </button>
            </div>
            
            <div className="text-center mt-4">
              <p className="text-sm text-on-surface-variant">
                Nova empresa?{' '}
                <a href="/register" className="font-bold text-cyan hover:underline">
                  Cadastre-se aqui
                </a>
              </p>
            </div>
          </form>
        </div>
        
        <p className="mt-8 text-center text-xs text-on-surface-variant">
          &copy; 2026 LM Bot Atendimento. Todos os direitos reservados.
        </p>
      </div>
    </div>
  );
}
