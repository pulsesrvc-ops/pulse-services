"use client"

import React from 'react';
import { ProvidersView } from '@/modules/providers/ui/providers-view';

export default function UsersPage() {
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="mb-2">
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Gestão de Usuários</h1>
        <p className="text-gray-500 mt-1">Gerencie a equipe interna, prestadores de serviço e acessos ao sistema.</p>
      </header>
      
      <main>
        <ProvidersView />
      </main>
    </div>
  );
}
