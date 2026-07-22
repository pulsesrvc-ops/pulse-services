"use client"

import React from 'react';
import { useAuth } from '@/modules/auth/application/use-auth';

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="max-w-7xl mx-auto space-y-xl">
      {/* Greeting & Alert Section */}
      <div className="flex flex-col gap-md">
        <h2 className="font-display-lg text-[32px] md:text-display-lg text-white">
          Olá, {user?.name || 'Visitante'}
        </h2>
        {/* Alert Banner */}
        <div className="bg-error-container/20 border border-error/50 rounded-lg p-md flex items-start gap-md backdrop-blur-sm">
          <span className="material-symbols-outlined text-error mt-0.5">warning</span>
          <div className="flex-1">
            <h3 className="font-title-md text-title-md text-error mb-1">Atenção Necessária</h3>
            <p className="text-on-surface-variant text-body-sm">
              3 ordem(s) de serviço com prioridade URGENTE requerem sua atenção imediata.
            </p>
          </div>
          <button className="text-on-surface-variant hover:text-white transition-colors">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>
      </div>

      {/* Stats Bento Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-md">
        {/* Stat 1 */}
        <div className="bg-card border border-subtle rounded-xl p-md flex flex-col justify-between hover:border-cyan/50 transition-colors group">
          <div className="flex justify-between items-start mb-lg">
            <div className="p-2 rounded-lg bg-surface-container text-on-surface-variant group-hover:text-cyan group-hover:bg-cyan/10 transition-colors">
              <span className="material-symbols-outlined">receipt_long</span>
            </div>
          </div>
          <div>
            <p className="font-label-caps text-label-caps text-on-surface-variant mb-1">TOTAL OS</p>
            <p className="font-headline-lg text-headline-lg text-white">9</p>
          </div>
        </div>

        {/* Stat 2 */}
        <div className="bg-card border border-subtle rounded-xl p-md flex flex-col justify-between hover:border-cyan/50 transition-colors group relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="flex justify-between items-start mb-lg relative z-10">
            <div className="p-2 rounded-lg bg-surface-container text-cyan group-hover:bg-cyan/20 transition-colors">
              <span className="material-symbols-outlined">pending_actions</span>
            </div>
          </div>
          <div className="relative z-10">
            <p className="font-label-caps text-label-caps text-on-surface-variant mb-1">OS ABERTAS</p>
            <p className="font-headline-lg text-headline-lg text-white">2</p>
          </div>
        </div>

        {/* Stat 3 */}
        <div className="bg-card border border-subtle rounded-xl p-md flex flex-col justify-between hover:border-cyan/50 transition-colors group">
          <div className="flex justify-between items-start mb-lg">
            <div className="p-2 rounded-lg bg-surface-container text-tertiary-container group-hover:bg-tertiary-container/10 transition-colors">
              <span className="material-symbols-outlined">autorenew</span>
            </div>
          </div>
          <div>
            <p className="font-label-caps text-label-caps text-on-surface-variant mb-1">EM ANDAMENTO</p>
            <p className="font-headline-lg text-headline-lg text-white">1</p>
          </div>
        </div>

        {/* Stat 4 */}
        <div className="bg-card border border-subtle rounded-xl p-md flex flex-col justify-between hover:border-cyan/50 transition-colors group">
          <div className="flex justify-between items-start mb-lg">
            <div className="p-2 rounded-lg bg-surface-container text-primary-fixed-dim group-hover:bg-primary-fixed-dim/10 transition-colors">
              <span className="material-symbols-outlined">engineering</span>
            </div>
          </div>
          <div>
            <p className="font-label-caps text-label-caps text-on-surface-variant mb-1">TÉCNICOS ATIVOS</p>
            <p className="font-headline-lg text-headline-lg text-white">3</p>
          </div>
        </div>

        {/* Stat 5 */}
        <div className="bg-card border border-subtle rounded-xl p-md flex flex-col justify-between hover:border-cyan/50 transition-colors group">
          <div className="flex justify-between items-start mb-lg">
            <div className="p-2 rounded-lg bg-surface-container text-secondary group-hover:bg-secondary/10 transition-colors">
              <span className="material-symbols-outlined">groups</span>
            </div>
          </div>
          <div>
            <p className="font-label-caps text-label-caps text-on-surface-variant mb-1">TOTAL CLIENTES</p>
            <p className="font-headline-lg text-headline-lg text-white">1</p>
          </div>
        </div>

        {/* Stat 6 */}
        <div className="bg-card border border-subtle rounded-xl p-md flex flex-col justify-between hover:border-cyan/50 transition-colors group">
          <div className="flex justify-between items-start mb-lg">
            <div className="p-2 rounded-lg bg-surface-container text-green-400 group-hover:bg-green-400/10 transition-colors">
              <span className="material-symbols-outlined">check_circle</span>
            </div>
          </div>
          <div>
            <p className="font-label-caps text-label-caps text-on-surface-variant mb-1">OS FINALIZADAS</p>
            <p className="font-headline-lg text-headline-lg text-white">4</p>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-md">
        {/* Status Donut Chart Proxy */}
        <div className="bg-card border border-subtle rounded-xl p-md lg:col-span-1 min-h-[300px] flex flex-col">
          <h3 className="font-title-md text-title-md text-white mb-md">Status das Ordens</h3>
          <div className="flex-1 flex items-center justify-center relative">
            <div className="w-48 h-48 rounded-full border-[16px] border-surface-container-highest relative flex items-center justify-center">
              <div 
                className="absolute inset-0 rounded-full border-[16px] border-green-500/80" 
                style={{ 
                  clipPath: 'polygon(50% 50%, 100% 0, 100% 100%, 0 100%, 0 50%)', 
                  borderRightColor: 'transparent', 
                  borderBottomColor: 'transparent', 
                  borderLeftColor: 'transparent', 
                  transform: 'rotate(45deg)' 
                }}
              ></div>
              <div 
                className="absolute inset-0 rounded-full border-[16px] border-cyan" 
                style={{ 
                  clipPath: 'polygon(50% 50%, 100% 0, 100% 100%)', 
                  borderBottomColor: 'transparent', 
                  borderLeftColor: 'transparent', 
                  borderTopColor: 'transparent', 
                  transform: 'rotate(135deg)' 
                }}
              ></div>
              <div className="text-center z-10">
                <span className="block font-headline-lg text-headline-lg text-white">9</span>
                <span className="block text-body-sm text-on-surface-variant">Total</span>
              </div>
            </div>
          </div>
          <div className="flex justify-center gap-md mt-sm flex-wrap">
            <div className="flex items-center gap-xs"><span className="w-3 h-3 rounded-full bg-cyan"></span><span className="text-body-sm text-on-surface-variant">Abertas (2)</span></div>
            <div className="flex items-center gap-xs"><span className="w-3 h-3 rounded-full bg-tertiary-container"></span><span className="text-body-sm text-on-surface-variant">Andamento (1)</span></div>
            <div className="flex items-center gap-xs"><span className="w-3 h-3 rounded-full bg-green-500/80"></span><span className="text-body-sm text-on-surface-variant">Concluídas (4)</span></div>
          </div>
        </div>

        {/* Priority Bar Chart Proxy */}
        <div className="bg-card border border-subtle rounded-xl p-md lg:col-span-2 min-h-[300px] flex flex-col">
          <h3 className="font-title-md text-title-md text-white mb-md">Distribuição por Prioridade</h3>
          <div className="flex-1 flex items-end gap-md pt-lg pb-md px-sm border-b border-l border-subtle relative">
            <div className="absolute left-[-20px] bottom-4 text-xs text-on-surface-variant">0</div>
            <div className="absolute left-[-20px] top-[50%] text-xs text-on-surface-variant">2</div>
            <div className="absolute left-[-20px] top-4 text-xs text-on-surface-variant">4</div>
            <div className="absolute left-0 right-0 top-4 border-t border-subtle/50 border-dashed"></div>
            <div className="absolute left-0 right-0 top-[50%] border-t border-subtle/50 border-dashed"></div>
            
            <div className="flex-1 flex flex-col justify-end items-center group relative h-full">
              <div className="w-16 bg-surface-container-highest hover:bg-surface-container-high transition-colors rounded-t-sm relative h-[25%] flex justify-center">
                <div className="absolute -top-6 opacity-0 group-hover:opacity-100 transition-opacity bg-surface px-2 py-1 rounded text-xs border border-subtle">1</div>
              </div>
              <span className="text-body-sm text-on-surface-variant mt-2 absolute -bottom-6">Baixa</span>
            </div>
            
            <div className="flex-1 flex flex-col justify-end items-center group relative h-full">
              <div className="w-16 bg-cyan/70 hover:bg-cyan transition-colors rounded-t-sm relative h-[75%] flex justify-center">
                <div className="absolute -top-6 opacity-0 group-hover:opacity-100 transition-opacity bg-surface px-2 py-1 rounded text-xs border border-subtle">3</div>
              </div>
              <span className="text-body-sm text-on-surface-variant mt-2 absolute -bottom-6">Normal</span>
            </div>
            
            <div className="flex-1 flex flex-col justify-end items-center group relative h-full">
              <div className="w-16 bg-tertiary-container/80 hover:bg-tertiary-container transition-colors rounded-t-sm relative h-[50%] flex justify-center">
                <div className="absolute -top-6 opacity-0 group-hover:opacity-100 transition-opacity bg-surface px-2 py-1 rounded text-xs border border-subtle">2</div>
              </div>
              <span className="text-body-sm text-on-surface-variant mt-2 absolute -bottom-6">Alta</span>
            </div>
            
            <div className="flex-1 flex flex-col justify-end items-center group relative h-full">
              <div className="w-16 bg-error/80 hover:bg-error transition-colors rounded-t-sm relative h-[75%] flex justify-center">
                <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(0,0,0,0.1)_25%,rgba(0,0,0,0.1)_50%,transparent_50%,transparent_75%,rgba(0,0,0,0.1)_75%,rgba(0,0,0,0.1)_100%)] bg-[length:10px_10px]"></div>
                <div className="absolute -top-6 opacity-0 group-hover:opacity-100 transition-opacity bg-surface px-2 py-1 rounded text-xs border border-subtle">3</div>
              </div>
              <span className="text-body-sm text-error mt-2 absolute -bottom-6 font-medium">Urgente</span>
            </div>
          </div>
          <div className="h-6"></div>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-card border border-subtle rounded-xl overflow-hidden">
        <div className="p-md border-b border-subtle flex justify-between items-center bg-surface-container-highest/30">
          <h3 className="font-title-md text-title-md text-white">Últimas Atividades</h3>
          <button className="text-cyan text-body-sm hover:underline flex items-center gap-xs">
            Ver Todas <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-subtle bg-surface/50">
                <th className="py-3 px-4 font-label-caps text-label-caps text-on-surface-variant whitespace-nowrap">ID</th>
                <th className="py-3 px-4 font-label-caps text-label-caps text-on-surface-variant">TÍTULO</th>
                <th className="py-3 px-4 font-label-caps text-label-caps text-on-surface-variant">CLIENTE</th>
                <th className="py-3 px-4 font-label-caps text-label-caps text-on-surface-variant">TÉCNICO</th>
                <th className="py-3 px-4 font-label-caps text-label-caps text-on-surface-variant">PRIORIDADE</th>
                <th className="py-3 px-4 font-label-caps text-label-caps text-on-surface-variant text-right">STATUS</th>
              </tr>
            </thead>
            <tbody className="text-body-sm font-code-sm">
              <tr className="border-b border-subtle hover:bg-surface-container/50 transition-colors cursor-pointer group">
                <td className="py-3 px-4 text-on-surface-variant group-hover:text-cyan transition-colors">#OS-2024-009</td>
                <td className="py-3 px-4 text-white font-body-sm">Falha no Servidor Principal</td>
                <td className="py-3 px-4 text-on-surface-variant font-body-sm">TechCorp Indústrias</td>
                <td className="py-3 px-4 text-on-surface-variant font-body-sm flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-surface-container flex items-center justify-center text-[10px] text-cyan border border-cyan/30">JS</div>
                  João S.
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-error"></span>
                    <span className="text-error font-body-sm">Urgente</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-right">
                  <span className="inline-flex items-center px-2 py-1 rounded-md bg-surface border border-subtle text-cyan text-[11px] font-medium tracking-wide">
                    ABERTA
                  </span>
                </td>
              </tr>
              <tr className="border-b border-subtle hover:bg-surface-container/50 transition-colors cursor-pointer group">
                <td className="py-3 px-4 text-on-surface-variant group-hover:text-cyan transition-colors">#OS-2024-008</td>
                <td className="py-3 px-4 text-white font-body-sm">Manutenção Preventiva Ar Condicionado</td>
                <td className="py-3 px-4 text-on-surface-variant font-body-sm">Edifício Central</td>
                <td className="py-3 px-4 text-on-surface-variant font-body-sm flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-surface-container flex items-center justify-center text-[10px] text-tertiary-container border border-tertiary-container/30">MA</div>
                  Maria A.
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-cyan"></span>
                    <span className="text-on-surface-variant font-body-sm">Normal</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-right">
                  <span className="inline-flex items-center px-2 py-1 rounded-md bg-tertiary-container/10 border border-tertiary-container/30 text-tertiary-container text-[11px] font-medium tracking-wide">
                    EM ANDAMENTO
                  </span>
                </td>
              </tr>
              <tr className="border-b border-subtle hover:bg-surface-container/50 transition-colors cursor-pointer group">
                <td className="py-3 px-4 text-on-surface-variant group-hover:text-cyan transition-colors">#OS-2024-007</td>
                <td className="py-3 px-4 text-white font-body-sm">Troca de Cabeamento de Rede</td>
                <td className="py-3 px-4 text-on-surface-variant font-body-sm">TechCorp Indústrias</td>
                <td className="py-3 px-4 text-on-surface-variant font-body-sm flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-surface-container flex items-center justify-center text-[10px] text-on-surface-variant border border-subtle">PR</div>
                  Pedro R.
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-tertiary-container"></span>
                    <span className="text-on-surface-variant font-body-sm">Alta</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-right">
                  <span className="inline-flex items-center px-2 py-1 rounded-md bg-green-500/10 border border-green-500/30 text-green-400 text-[11px] font-medium tracking-wide">
                    FINALIZADA
                  </span>
                </td>
              </tr>
              <tr className="hover:bg-surface-container/50 transition-colors cursor-pointer group">
                <td className="py-3 px-4 text-on-surface-variant group-hover:text-cyan transition-colors">#OS-2024-006</td>
                <td className="py-3 px-4 text-white font-body-sm">Instalação de Câmeras de Segurança</td>
                <td className="py-3 px-4 text-on-surface-variant font-body-sm">Galpão Sul Logística</td>
                <td className="py-3 px-4 text-on-surface-variant font-body-sm flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-surface-container flex items-center justify-center text-[10px] text-cyan border border-cyan/30">JS</div>
                  João S.
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-surface-container-highest"></span>
                    <span className="text-on-surface-variant font-body-sm">Baixa</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-right">
                  <span className="inline-flex items-center px-2 py-1 rounded-md bg-green-500/10 border border-green-500/30 text-green-400 text-[11px] font-medium tracking-wide">
                    FINALIZADA
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div className="h-8"></div>
    </div>
  );
}
