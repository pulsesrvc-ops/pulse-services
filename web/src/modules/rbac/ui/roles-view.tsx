"use client";

import React, { useState, useEffect } from 'react';
import { DndContext, useDraggable, useDroppable, DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { Shield, Save, Plus, GripVertical, Trash2, ShieldAlert, Users, ChevronRight, Check, CheckSquare, ArrowRight, ArrowLeft, Trash } from 'lucide-react';
import apiClient from '@/shared/lib/api-client';
import { cn } from '@/shared/lib/utils';

interface Permission {
  id: string;
  name: string;
  description: string;
}

interface Role {
  id: string;
  name: string;
  permissions: string[];
}

function DraggableItem({ 
  id, 
  permission, 
  onAdd, 
  onRemove,
  isSelected,
  onSelect
}: { 
  id: string; 
  permission: Permission; 
  onAdd?: () => void;
  onRemove?: () => void;
  isSelected?: boolean;
  onSelect?: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id,
    data: { permission },
  });
  
  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    zIndex: 999,
  } : undefined;

  return (
    <div ref={setNodeRef} style={style}
         className={cn(
           "flex items-center justify-between p-3 bg-white border rounded-xl shadow-sm transition-all group",
           isSelected ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-blue-300"
         )}>
      <div className="flex items-center flex-1 gap-3">
        {/* DRAG HANDLE - Aplica os listeners APENAS aqui para não bugar os cliques */}
        <div {...listeners} {...attributes} className="cursor-grab active:cursor-grabbing p-1 text-gray-300 hover:text-gray-500 rounded">
          <GripVertical size={16} />
        </div>
        
        {/* Checkbox de seleção */}
        {onSelect && (
          <input 
            type="checkbox" 
            checked={isSelected}
            onChange={onSelect}
            className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
          />
        )}
        
        <div className="flex-1 cursor-pointer" onClick={onSelect}>
          <p className="text-sm font-bold text-gray-800">{permission.name}</p>
          <p className="text-[10px] text-gray-500 mt-0.5">{permission.description}</p>
        </div>
      </div>
      
      {/* Botão de Adição Rápida */}
      {onAdd && (
        <button 
          onClick={onAdd}
          className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-colors"
        >
          <Plus size={16} />
        </button>
      )}

      {/* Botão de Remoção Rápida */}
      {onRemove && (
        <button 
          onClick={onRemove}
          className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-colors opacity-0 group-hover:opacity-100"
        >
          <Trash2 size={16} />
        </button>
      )}
    </div>
  );
}

function DroppableArea({ id, title, icon: Icon, children, isOver, headerActions }: any) {
  const { setNodeRef } = useDroppable({ id });
  return (
    <div ref={setNodeRef} className={cn(
      "flex flex-col flex-1 p-5 rounded-3xl border-2 transition-all min-h-[400px]",
      isOver ? "border-blue-500 bg-blue-50/50" : "border-dashed border-gray-200 bg-gray-50/50"
    )}>
      <div className="flex justify-between items-center mb-4 border-b border-gray-200/50 pb-4">
        <h4 className="font-bold text-gray-700 flex items-center gap-2">
          <Icon size={18} className="text-blue-500" /> {title}
        </h4>
        <div className="flex gap-2">
          {headerActions}
        </div>
      </div>
      <div className="flex-1 flex flex-col gap-2 overflow-y-auto max-h-[500px]">
        {children}
      </div>
    </div>
  );
}

export function RolesView() {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [newRoleName, setNewRoleName] = useState('');
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);

  // Estados para seleção em massa
  const [selectedAvailable, setSelectedAvailable] = useState<string[]>([]);
  const [selectedAssigned, setSelectedAssigned] = useState<string[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  // Limpa seleções ao trocar de perfil
  useEffect(() => {
    setSelectedAvailable([]);
    setSelectedAssigned([]);
  }, [selectedRoleId]);

  async function loadData() {
    try {
      const [permsRes, rolesRes] = await Promise.all([
        apiClient.get('/api/rbac/permissions'),
        apiClient.get('/api/rbac/roles')
      ]);
      setPermissions(permsRes.data);
      
      const loadedRoles = rolesRes.data.map((r: any) => ({
        ...r,
        permissions: r.permissions || []
      }));
      setRoles(loadedRoles);
      
      if (loadedRoles.length > 0) {
        setSelectedRoleId(loadedRoles[0].id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCreateRole() {
    if (!newRoleName.trim()) return;
    try {
      const res = await apiClient.post('/api/rbac/roles', { name: newRoleName, description: '' });
      const newRole = { ...res.data, permissions: [] };
      setRoles([...roles, newRole]);
      setSelectedRoleId(newRole.id);
      setNewRoleName('');
    } catch (e) {
      alert('Erro ao criar perfil');
    }
  }

  async function saveRoles() {
    try {
      await Promise.all(roles.map(r => 
        apiClient.put(`/api/rbac/roles/${r.id}/permissions`, { permissions: r.permissions })
      ));
      alert('Permissões salvas com sucesso!');
    } catch (e) {
      alert('Erro ao salvar');
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || !selectedRoleId) return;

    const permId = active.id as string;
    const targetContainer = over.id as string; // 'assigned' or 'available'

    setRoles(prev => prev.map(r => {
      if (r.id === selectedRoleId) {
        if (targetContainer === 'assigned' && !r.permissions.includes(permId)) {
          return { ...r, permissions: [...r.permissions, permId] };
        }
        if (targetContainer === 'available' && r.permissions.includes(permId)) {
          return { ...r, permissions: r.permissions.filter(p => p !== permId) };
        }
      }
      return r;
    }));
  }

  // --- Funções de Ação Rápida e em Massa --- //

  function movePermissions(permIds: string[], toAssigned: boolean) {
    if (!selectedRoleId || permIds.length === 0) return;
    
    setRoles(prev => prev.map(r => {
      if (r.id === selectedRoleId) {
        if (toAssigned) {
          const newPerms = new Set([...r.permissions, ...permIds]);
          return { ...r, permissions: Array.from(newPerms) };
        } else {
          return { ...r, permissions: r.permissions.filter(p => !permIds.includes(p)) };
        }
      }
      return r;
    }));

    // Limpar seleção
    if (toAssigned) setSelectedAvailable([]);
    else setSelectedAssigned([]);
  }

  function toggleAvailableSelection(id: string) {
    setSelectedAvailable(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  function toggleAssignedSelection(id: string) {
    setSelectedAssigned(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  if (isLoading) return <div className="p-10 text-center text-gray-500">Carregando RBAC...</div>;

  const selectedRole = roles.find(r => r.id === selectedRoleId);
  
  const assignedPerms = selectedRole 
    ? selectedRole.permissions.map(pid => permissions.find(p => p.id === pid)).filter(Boolean) as Permission[]
    : [];
  
  const availablePerms = selectedRole
    ? permissions.filter(p => !selectedRole.permissions.includes(p.id))
    : [];

  return (
    <div className="bg-white p-8 rounded-3xl border border-gray-200">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h3 className="text-2xl font-black text-gray-900 tracking-tight">Perfis e Acessos</h3>
          <p className="text-gray-500 mt-1 text-sm">Selecione um perfil e gerencie suas permissões em massa, clicando ou arrastando.</p>
        </div>
        <button 
          onClick={saveRoles}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-bold text-sm rounded-xl hover:bg-blue-700 transition-all shadow-md shadow-blue-200"
        >
          <Save size={18} /> Salvar Alterações
        </button>
      </div>

      <div className="flex gap-8">
        {/* Coluna Esquerda: Lista de Perfis */}
        <div className="w-1/4 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <h4 className="font-bold text-gray-700 flex items-center gap-2 mb-2">
              <Users size={18} className="text-purple-500" /> Perfis da Empresa
            </h4>
            {roles.map(role => (
              <button
                key={role.id}
                onClick={() => setSelectedRoleId(role.id)}
                className={cn(
                  "flex justify-between items-center p-4 rounded-2xl border text-left transition-all group",
                  selectedRoleId === role.id 
                    ? "bg-gray-900 border-gray-900 text-white shadow-lg"
                    : "bg-white border-gray-200 text-gray-600 hover:border-gray-400"
                )}
              >
                <div className="flex flex-col">
                  <span className="font-bold text-sm">{role.name}</span>
                  <span className={cn(
                    "text-[10px] mt-1",
                    selectedRoleId === role.id ? "text-gray-400" : "text-gray-400"
                  )}>
                    {role.permissions.length} permissões
                  </span>
                </div>
                <ChevronRight size={16} className={cn(
                  "transition-transform",
                  selectedRoleId === role.id ? "translate-x-1 text-white" : "text-gray-300 opacity-0 group-hover:opacity-100 group-hover:translate-x-1"
                )} />
              </button>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100 flex flex-col gap-2">
            <input 
              type="text" 
              value={newRoleName}
              onChange={e => setNewRoleName(e.target.value)}
              placeholder="Nome do novo perfil..." 
              className="px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-blue-500 outline-none w-full bg-gray-50"
            />
            <button 
              onClick={handleCreateRole}
              className="flex items-center justify-center gap-2 p-3 bg-gray-100 text-gray-700 font-bold text-sm rounded-xl hover:bg-gray-200 transition-colors"
            >
              <Plus size={16} /> Criar Perfil
            </button>
          </div>
        </div>

        {/* Coluna Direita: Permissões do Perfil Selecionado */}
        <div className="w-3/4 flex flex-col bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
          {!selectedRole ? (
            <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-gray-400 gap-4">
              <ShieldAlert size={48} className="opacity-20" />
              <p>Selecione um perfil ao lado para gerenciar as permissões.</p>
            </div>
          ) : (
            <>
              <div className="mb-6 pb-4 border-b border-gray-100 flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Editando: {selectedRole.name}</h2>
                  <p className="text-sm text-gray-500">Mova as permissões usando as checkboxes para ações em massa.</p>
                </div>
              </div>

              <DndContext onDragEnd={handleDragEnd}>
                <div className="flex gap-6">
                  
                  {/* Disponíveis */}
                  <DroppableArea 
                    id="available" 
                    title="Disponíveis" 
                    icon={Shield}
                    headerActions={
                      <>
                        <button 
                          onClick={() => movePermissions(availablePerms.map(p => p.id), true)}
                          className="px-3 py-1.5 text-xs font-bold bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg flex items-center gap-1 transition-colors"
                          title="Adicionar Todas"
                        >
                          Todas <ArrowRight size={14} />
                        </button>
                        {selectedAvailable.length > 0 && (
                          <button 
                            onClick={() => movePermissions(selectedAvailable, true)}
                            className="px-3 py-1.5 text-xs font-bold bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg flex items-center gap-1 transition-colors"
                          >
                            Add Seleção ({selectedAvailable.length})
                          </button>
                        )}
                      </>
                    }
                  >
                    {availablePerms.length === 0 && (
                      <div className="text-center text-sm text-gray-400 py-10">Nenhuma permissão sobrando.</div>
                    )}
                    {availablePerms.map(perm => (
                      <DraggableItem 
                        key={perm.id} 
                        id={perm.id} 
                        permission={perm}
                        isSelected={selectedAvailable.includes(perm.id)}
                        onSelect={() => toggleAvailableSelection(perm.id)}
                        onAdd={() => movePermissions([perm.id], true)}
                      />
                    ))}
                  </DroppableArea>

                  {/* Atribuídas */}
                  <DroppableArea 
                    id="assigned" 
                    title="Atribuídas" 
                    icon={Check}
                    headerActions={
                      <>
                        {selectedAssigned.length > 0 && (
                          <button 
                            onClick={() => movePermissions(selectedAssigned, false)}
                            className="px-3 py-1.5 text-xs font-bold bg-red-100 hover:bg-red-200 text-red-700 rounded-lg flex items-center gap-1 transition-colors"
                          >
                            Remover ({selectedAssigned.length})
                          </button>
                        )}
                        <button 
                          onClick={() => movePermissions(assignedPerms.map(p => p.id), false)}
                          className="px-3 py-1.5 text-xs font-bold bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg flex items-center gap-1 transition-colors"
                          title="Remover Todas"
                        >
                          <ArrowLeft size={14} /> Todas
                        </button>
                      </>
                    }
                  >
                    {assignedPerms.length === 0 && (
                      <div className="text-center text-sm text-gray-400 py-10 flex flex-col items-center gap-2">
                        <ShieldAlert size={24} className="opacity-50" />
                        Sem permissões
                      </div>
                    )}
                    {assignedPerms.map(perm => (
                      <DraggableItem 
                        key={perm.id} 
                        id={perm.id} 
                        permission={perm} 
                        isSelected={selectedAssigned.includes(perm.id)}
                        onSelect={() => toggleAssignedSelection(perm.id)}
                        onRemove={() => movePermissions([perm.id], false)}
                      />
                    ))}
                  </DroppableArea>

                </div>
              </DndContext>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
