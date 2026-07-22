"use client"

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/modules/auth/application/use-auth';

interface SidebarItem {
  name: string;
  href: string;
  icon: string;
  requiredPermission?: string;
}

const sidebarItems: SidebarItem[] = [
  { name: 'Dashboard', href: '/', icon: 'dashboard', requiredPermission: 'dashboard.view' },
  { name: 'Fluxos', href: '/flows', icon: 'account_tree', requiredPermission: 'flows.view' },
  { name: 'Ver Chats', href: '/chats', icon: 'forum', requiredPermission: 'chats.view' },
  { name: 'Usuários', href: '/users', icon: 'group', requiredPermission: 'users.view' },
  { name: 'Configurações', href: '/settings', icon: 'settings', requiredPermission: 'settings.view' },
  { name: 'Gerenciar Agenda', href: '/calendar', icon: 'calendar_month', requiredPermission: 'calendar.view' },
  { name: 'Nova Empresa', href: '/tenants', icon: 'domain_add', requiredPermission: 'tenants.create' },
];

export function MainLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();
  const { user, loading, logout, isAuthenticated } = useAuth();
  const router = useRouter();

  // Redireciona para o login se não estiver autenticado (exceto na tela de login)
  React.useEffect(() => {
    if (!loading && !isAuthenticated && pathname !== '/login') {
      router.push('/login');
    }
  }, [loading, isAuthenticated, pathname, router]);

  if (pathname === '/login') {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#0f172a]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan text-cyan"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#0f172a] text-body-md w-full">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/70 z-40 md:hidden" 
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* SideNavBar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-surface-container text-primary flex flex-col
        transform transition-transform duration-300 ease-in-out py-lg border-r border-subtle shrink-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0 md:flex
      `}>
        {/* Brand */}
        <div className="px-md mb-xl flex items-center gap-sm">
          <div className="w-10 h-10 rounded bg-cyan flex items-center justify-center text-[#0f172a]">
            <span className="material-symbols-outlined font-bold">home_repair_service</span>
          </div>
          <div>
            <h1 className="font-headline-lg text-title-md font-bold text-primary leading-tight">Filip Central</h1>
            <p className="font-label-caps text-label-caps text-on-surface-variant">Management Suite</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-sm space-y-xs overflow-y-auto">
          {sidebarItems
            .filter((item) => {
              if (user?.role === 'supervisor') return true;
              if (!item.requiredPermission) return true;
              return user?.permissions?.includes(item.requiredPermission);
            })
            .map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-md px-md py-sm rounded-lg transition-all active:opacity-80
                    ${isActive 
                      ? 'bg-secondary-container text-on-secondary-container' 
                      : 'text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface'
                    }`}
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <span className="material-symbols-outlined">{item.icon}</span>
                  <span>{item.name}</span>
                </Link>
              );
            })}
        </nav>

        {/* CTA & Footer Nav */}
        <div className="mt-auto px-sm flex flex-col gap-sm pt-md border-t border-subtle mx-sm">
          <button className="btn-primary w-full py-sm rounded-lg font-title-md text-sm font-semibold flex items-center justify-center gap-xs">
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>add</span>
            New Service Order
          </button>
          
          <Link href="/support" className="flex items-center gap-md text-on-surface-variant px-md py-sm hover:bg-surface-container-highest hover:text-on-surface transition-all rounded-lg mt-xs">
            <span className="material-symbols-outlined">help</span>
            <span>Support</span>
          </Link>
          
          <button onClick={logout} className="flex items-center gap-md text-on-surface-variant px-md py-sm hover:bg-surface-container-highest hover:text-on-surface transition-all rounded-lg w-full text-left">
            <span className="material-symbols-outlined">logout</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden bg-[#0f172a]">
        {/* TopNavBar */}
        <header className="flex justify-between items-center w-full px-margin-mobile md:px-margin-desktop h-16 bg-surface text-primary border-b border-subtle z-10 shrink-0">
          {/* Mobile Menu Toggle */}
          <button onClick={() => setIsSidebarOpen(true)} className="md:hidden text-on-surface-variant hover:text-primary">
            <span className="material-symbols-outlined">menu</span>
          </button>

          {/* Search */}
          <div className="flex-1 max-w-[448px] hidden md:flex items-center">
            <div className="relative w-full">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
              <input 
                type="text" 
                placeholder="Search orders, clients..." 
                className="w-full bg-[#1e293b] border border-subtle rounded-full py-1.5 pl-10 pr-4 text-body-sm text-on-surface focus:outline-none focus:border-cyan focus:ring-1 focus:ring-cyan transition-colors"
              />
            </div>
          </div>

          {/* Mobile Brand */}
          <div className="md:hidden font-headline-lg-mobile text-headline-lg-mobile font-bold text-primary">
            Filip Central
          </div>

          {/* Trailing Actions */}
          <div className="flex items-center gap-md">
            <button className="relative p-2 rounded-full text-on-surface-variant hover:bg-surface-container-high transition-colors">
              <span className="material-symbols-outlined">notifications</span>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-error rounded-full"></span>
            </button>
            <button className="p-2 rounded-full text-on-surface-variant hover:bg-surface-container-high transition-colors hidden md:block">
              <span className="material-symbols-outlined">settings</span>
            </button>
            <div className="w-8 h-8 rounded-full bg-surface-container-highest overflow-hidden border border-subtle flex items-center justify-center font-bold text-sm bg-cyan text-[#0f172a]">
              {user?.role === 'supervisor' ? 'SU' : 'US'}
            </div>
          </div>
        </header>

        {/* Scrollable Main Canvas */}
        <main className="flex-1 overflow-y-auto p-margin-mobile md:p-margin-desktop">
          {children}
        </main>
      </div>
    </div>
  );
}
