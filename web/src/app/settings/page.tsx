"use client"

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { ServicesView } from '@/modules/services/ui/services-view';
import { 
  Settings, Users, Scissors, Phone,
  ChevronRight, CheckCircle2, Calendar, Shield
} from 'lucide-react';
import { cn } from '@/shared/lib/utils';

type Tab = 'phones' | 'services' | 'integrations' | 'roles';

// Componente Lazy para evitar carregar o DndKit na home
import dynamic from 'next/dynamic';
const RolesView = dynamic(() => import('@/modules/rbac/ui/roles-view').then(m => m.RolesView), { ssr: false });

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>('roles');
  const [isCalendarConnected, setIsCalendarConnected] = useState(false);
  const searchParams = useSearchParams();

  useEffect(() => {
    // Detecta o redirecionamento de sucesso do Google OAuth
    if (searchParams.get('integration') === 'success') {
      setIsCalendarConnected(true);
      setActiveTab('integrations');
      // Limpa o parâmetro da URL sem recarregar a página
      window.history.replaceState({}, '', '/settings');
    }
  }, [searchParams]);

  const tabs = [
    { id: 'roles', label: 'Perfis e Acessos', icon: Shield, description: 'Controle quem vê o quê' },
    { id: 'services', label: 'Serviços', icon: Scissors, description: 'Catálogo de preços e durações' },
    { id: 'phones', label: 'Telefones', icon: Phone, description: 'Conecte seus números de WhatsApp' },
    { id: 'integrations', label: 'Integrações', icon: Settings, description: 'Google Agenda e outros' },
  ] as const;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <header>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Configurações</h1>
        <p className="text-gray-500 mt-1">Gerencie a estrutura do seu negócio e equipe em um só lugar.</p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar de Tabs */}
        <aside className="w-full lg:w-72 space-y-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "w-full flex items-center p-4 rounded-2xl transition-all border text-left group",
                activeTab === tab.id
                  ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200"
                  : "bg-white border-gray-100 text-gray-600 hover:border-blue-300"
              )}
            >
              <div className={cn(
                "p-2 rounded-xl mr-4",
                activeTab === tab.id ? "bg-white/20" : "bg-gray-100 group-hover:bg-blue-50"
              )}>
                <tab.icon size={20} />
              </div>
              <div className="flex-1">
                <p className="font-bold text-sm">{tab.label}</p>
                <p className={cn(
                  "text-[10px] opacity-70",
                  activeTab === tab.id ? "text-blue-100" : "text-gray-400"
                )}>
                  {tab.description}
                </p>
              </div>
              <ChevronRight size={16} className={cn(
                "transition-transform",
                activeTab === tab.id ? "translate-x-1" : "opacity-0"
              )} />
            </button>
          ))}
        </aside>

        {/* Conteúdo da Tab */}
        <main className="flex-1 min-w-0">
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            {activeTab === 'roles' && <RolesView />}
            {activeTab === 'services' && <ServicesView />}
            {activeTab === 'phones' && (
              <div className="bg-white p-12 rounded-3xl border border-dashed border-gray-200 flex flex-col items-center text-center">
                <div className="p-4 bg-gray-50 rounded-full mb-4 text-gray-400">
                  <Phone size={48} />
                </div>
                <h3 className="text-xl font-bold text-gray-800">Gestão de Números</h3>
                <p className="text-gray-500 mt-2 max-w-[384px]">
                  Esta funcionalidade está sendo migrada do dashboard legado para o novo sistema.
                </p>
              </div>
            )}
            {activeTab === 'integrations' && (
              <div className="bg-white p-8 rounded-3xl border border-gray-200">
                <h3 className="text-xl font-bold text-gray-800 mb-6">Integrações de Agendamento</h3>
                <div className="flex flex-col gap-6 p-10 border rounded-3xl bg-white border-gray-100 shadow-sm">
                  {/* Header da Integração */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-gray-100">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-gray-100">
                        <img src="/google-calendar.png" alt="Google Calendar" className="w-10 h-10" />
                      </div>
                      <div>
                        <h4 className="font-bold text-2xl text-gray-900">Google Agenda</h4>
                        <p className="text-gray-500">Sincronize seus agendamentos automaticamente.</p>
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-center gap-2">
                      {isCalendarConnected ? (
                        <div className="flex items-center gap-2 px-6 py-3 bg-green-50 border border-green-200 text-green-700 font-bold text-sm rounded-xl shadow-sm">
                          <CheckCircle2 size={20} className="text-green-500" />
                          Conectado com Sucesso
                        </div>
                      ) : (
                        <>
                          <button 
                            className="flex items-center gap-2 px-6 py-3 bg-[#1a73e8] text-white font-bold text-sm rounded-xl hover:bg-blue-700 transition-all shadow-md"
                            onClick={async () => {
                              const token = localStorage.getItem('sessionToken');
                              if (!token) {
                                alert('Você precisa estar logado para conectar a conta.');
                                return;
                              }
                              try {
                                const res = await fetch('http://localhost:3001/api/calendar/auth', {
                                  headers: { Authorization: `Bearer ${token}` }
                                });
                                const data = await res.json();
                                if (data.url) {
                                  window.location.href = data.url;
                                } else {
                                  alert('Erro ao obter link de autorização: ' + (data.error || 'Desconhecido'));
                                }
                              } catch (e) {
                                alert('Erro ao conectar com o servidor.');
                              }
                            }}
                          >
                            <div className="w-5 h-5 bg-white rounded-sm flex items-center justify-center">
                              <img src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg" alt="G" className="w-3 h-3" />
                            </div>
                            Conectar com Google
                          </button>
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">RECOMENDADO</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Possibilidade 1: Padrão */}
                  <div className="bg-[#eef6ff] p-5 rounded-2xl border border-[#d8e9ff]">
                    <h5 className="flex items-center gap-2 text-sm font-bold text-gray-800 mb-2">
                      🚀 Conexão Plug & Play (Padrão)
                    </h5>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      Conecte sua agenda instantaneamente usando a infraestrutura da nossa plataforma. Sem configurações técnicas, pronto para usar em segundos. Ideal para quem busca agilidade máxima.
                    </p>
                  </div>

                  {/* Divisor */}
                  <div className="relative py-4">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-100"></div>
                    </div>
                    <div className="relative flex justify-center">
                      <span className="bg-white px-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">OU USE SUAS PRÓPRIAS CHAVES</span>
                    </div>
                  </div>

                  {/* Possibilidade 2: Avançada */}
                  <div className="flex flex-col gap-6">
                    <div>
                      <h5 className="flex items-center gap-2 text-sm font-bold text-gray-800 mb-2">
                        🛠️ Configuração Avançada (Whitelabel)
                      </h5>
                      <p className="text-sm text-gray-600">
                        Se você possui um projeto no <strong>Google Cloud Console</strong>, pode inserir suas credenciais abaixo. Isso fará com que o nome da sua própria empresa apareça na tela de autorização do cliente.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider ml-1">GOOGLE CLIENT ID</label>
                        <input 
                          type="text" 
                          placeholder="Ex: 123456-abcd.apps.googleusercontent.com" 
                          className="w-full rounded-2xl border border-gray-200 p-4 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50/30"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider ml-1">GOOGLE CLIENT SECRET</label>
                        <input 
                          type="password" 
                          placeholder="Ex: GOCSPX-abcd123456" 
                          className="w-full rounded-2xl border border-gray-200 p-4 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50/30"
                        />
                      </div>
                    </div>
                    
                    <div className="flex justify-end">
                      <button 
                        className="px-10 py-3 bg-[#1e293b] text-white font-bold text-sm rounded-2xl hover:bg-black transition-all shadow-lg"
                        onClick={() => alert('Salvando credenciais...')}
                      >
                        Salvar Chaves Próprias
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
