'use client';

import React, { useCallback, useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  Smile,
  Trash2,
  Plus,
  Save,
  MessageSquare,
  List,
  UserCheck,
  ChevronRight,
  X
} from 'lucide-react';
import EmojiPicker, { EmojiClickData, Theme, Categories, EmojiStyle } from 'emoji-picker-react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
  BackgroundVariant
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useFlows } from '@/modules/flows/application/use-flows';

const initialNodes: Node<any>[] = [
  {
    id: 'node-root',
    type: 'input',
    position: { x: 250, y: 5 },
    data: { label: 'Início do Fluxo', actionType: 'root' },
    style: { background: '#22c55e', color: 'white', borderRadius: '8px', border: 'none', width: 250, padding: 10 }
  }
];

const initialEdges: Edge<any>[] = [];

function EmojiPickerButton({ onSelect }: { onSelect: (emoji: string) => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);

  const updateCoords = () => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const pickerHeight = 350;
      const pickerWidth = 350;
      
      // Se tiver espaço para cima, abre para cima. Senão, para baixo.
      const top = rect.top > pickerHeight 
        ? rect.top - pickerHeight 
        : rect.top;
        
      setCoords({
        top: top,
        left: rect.left - pickerWidth - 10 // 10px de margem à esquerda do botão
      });
    }
  };

  useEffect(() => {
    if (isOpen) {
      updateCoords();
      window.addEventListener('scroll', updateCoords, true);
      window.addEventListener('resize', updateCoords);
    }
    return () => {
      window.removeEventListener('scroll', updateCoords, true);
      window.removeEventListener('resize', updateCoords);
    };
  }, [isOpen]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (pickerRef.current && !pickerRef.current.contains(event.target as HTMLElement) && 
          buttonRef.current && !buttonRef.current.contains(event.target as HTMLElement)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  
  return (
    <div className="relative inline-block">
      <style>{`
        .compact-picker .epr-body {
          padding: 10px !important;
        }
      `}</style>
      <button 
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="p-1 hover:bg-gray-100 rounded-md transition-colors text-gray-500 hover:text-blue-500"
      >
        <Smile size={20} />
      </button>
      
      {isOpen && createPortal(
        <div 
          ref={pickerRef}
          style={{ 
            position: 'fixed', 
            top: `${coords.top}px`, 
            left: `${coords.left}px`,
            zIndex: 999999 
          }}
          className="shadow-2xl compact-picker"
        >
          <EmojiPicker 
            onEmojiClick={(emojiData: EmojiClickData) => {
              onSelect(emojiData.emoji);
              setIsOpen(false);
            }}
            theme={Theme.LIGHT}
            width={350}
            height={350}
            emojiStyle={EmojiStyle.NATIVE}
            lazyLoadEmojis={true}
            searchPlaceholder="Buscar emoji..."
            previewConfig={{ showPreview: true }}
            skinTonesDisabled={false}
            searchDisabled={false}
            hiddenEmojis={['1f4a9']}
          />
        </div>,
        document.body
      )}
    </div>
  );
}

type FlowSummary = { id: string; name: string; is_active: boolean; created_at: string };

export default function FlowBuilderPage() {
  const { listFlows, fetchFlow, createFlow, saveFlow, activateFlow, deleteFlow, loading: isSaving } = useFlows();
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<any>>(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge<any>>(initialEdges);
  const [flowList, setFlowList] = useState<FlowSummary[]>([]);
  const [currentFlowId, setCurrentFlowId] = useState<string | null>(null);
  const [currentFlowName, setCurrentFlowName] = useState('Novo Fluxo');
  const [showNewModal, setShowNewModal] = useState(false);
  const [newFlowName, setNewFlowName] = useState('');
  const [selectedNode, setSelectedNode] = useState<Node<any> | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<Edge<any> | null>(null);

  const loadFlowList = async () => {
    const list = await listFlows();
    setFlowList(list as any);
  };

  const loadFlow = async (id: string) => {
    setSelectedNode(null); setSelectedEdge(null);
    const data = await fetchFlow(id);
    setNodes(data.nodes?.length > 0 ? data.nodes : initialNodes);
    setEdges(data.edges || []);
    setCurrentFlowId(id);
    setCurrentFlowName(data.name || 'Fluxo');
  };

  useEffect(() => {
    const init = async () => {
      const list: any[] = await listFlows();
      setFlowList(list);
      const active = list.find(f => f.is_active) || list[0];
      if (active) await loadFlow(active.id);
    };
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreateFlow = async () => {
    if (!newFlowName.trim()) return;
    const { flowId } = await createFlow(newFlowName.trim());
    setShowNewModal(false); setNewFlowName('');
    await loadFlowList();
    await loadFlow(flowId);
  };

  const handleActivateFlow = async (id: string) => {
    await activateFlow(id);
    setFlowList(prev => prev.map(f => ({ ...f, is_active: f.id === id })));
  };

  const handleDeleteFlow = async (id: string) => {
    if (!confirm('Excluir este fluxo? Esta ação não pode ser desfeita.')) return;
    await deleteFlow(id);
    const newList: any[] = await listFlows();
    setFlowList(newList);
    const next = newList.find(f => f.is_active) || newList[0];
    if (next) { await loadFlow(next.id); } else { setNodes(initialNodes); setEdges([]); setCurrentFlowId(null); }
  };

  const onConnect = useCallback(
    (params: Edge<any> | Connection) => setEdges((eds) => addEdge({ ...params, animated: true }, eds)),
    [setEdges],
  );

  const onNodeClick = (_event: React.MouseEvent, node: Node<any>) => {
    setSelectedNode(node);
    setSelectedEdge(null);
  };

  const onEdgeClick = (_event: React.MouseEvent, edge: Edge<any>) => {
    setSelectedEdge(edge);
    setSelectedNode(null);
  };

  const onPaneClick = () => {
    setSelectedNode(null);
    setSelectedEdge(null);
  };

  const handleAddNode = () => {
    const newNodeId = `node-${Date.now()}`;
    const newNode: Node<any> = {
      id: newNodeId,
      position: { x: Math.random() * 200 + 100, y: Math.random() * 200 + 100 },
      data: { label: 'Novo Nó', actionType: 'action_messages', messageText: '' },
      style: { background: '#3b82f6', color: 'white', borderRadius: '8px', border: 'none', width: 250, padding: 10 }
    };
    setNodes((nds) => [...nds, newNode]);
    setSelectedNode(newNode);
    setSelectedEdge(null);
  };

  const handleUpdateNodeLabel = (newLabel: string) => {
    if (!selectedNode) return;
    setNodes((nds) =>
      nds.map((n) => {
        if (n.id === selectedNode.id) {
          n.data = { ...n.data, label: newLabel };
        }
        return n;
      })
    );
    setSelectedNode((prev) => prev ? { ...prev, data: { ...prev.data, label: newLabel } } : null);
  };

  const handleUpdateEdgeCondition = (type: string, value: string) => {
    if (!selectedEdge) return;
    setEdges((eds) => 
      eds.map((e) => {
        if (e.id === selectedEdge.id) {
          return { 
            ...e, 
            label: type === 'DEFAULT' ? 'Fallback (Padrão)' : `Se: ${value}`,
            data: { ...e.data, conditionType: type, conditionValue: value } 
          };
        }
        return e;
      })
    );
    setSelectedEdge((prev) => prev ? { 
      ...prev, 
      label: type === 'DEFAULT' ? 'Fallback (Padrão)' : `Se: ${value}`,
      data: { ...prev.data, conditionType: type, conditionValue: value } 
    } : null);
  };

  const handleUpdateNodeType = (newType: string) => {
    if (!selectedNode) return;
    
    // Altera a cor baseada no tipo
    let bg = '#3b82f6';
    if (newType === 'action_menus') bg = '#8b5cf6';
    if (newType === 'action_handoff') bg = '#f59e0b';
    if (newType === 'action_google_calendar') bg = '#10b981';
    if (newType === 'action_list_providers') bg = '#0ea5e9';
    if (newType === 'action_api_calls') bg = '#ef4444';
    
    setNodes((nds) =>
      nds.map((n) => {
        if (n.id === selectedNode.id) {
          n.data = { ...n.data, actionType: newType };
          n.style = { ...n.style, background: bg };
        }
        return n;
      })
    );
    setSelectedNode((prev) => prev ? { 
      ...prev, 
      data: { ...prev.data, actionType: newType },
      style: { ...prev.style, background: bg }
    } : null);
  };

  const handleDeleteNode = () => {
    if (!selectedNode || selectedNode.id === 'node-root') return;
    
    setNodes((nds) => nds.filter((n) => n.id !== selectedNode.id));
    setEdges((eds) => eds.filter((e) => e.source !== selectedNode.id && e.target !== selectedNode.id));
    setSelectedNode(null);
  };

  const handleSaveFlow = async () => {
    if (!currentFlowId) { alert('Selecione ou crie um fluxo primeiro.'); return; }
    const flowData = {
      name: currentFlowName,
      nodes: nodes.map(n => ({ id: n.id, data: n.data, position: n.position })),
      edges: edges.map(e => ({ id: e.id, source: e.source, target: e.target, label: typeof e.label === 'string' ? e.label : undefined, data: e.data }))
    };
    try {
      await saveFlow(currentFlowId, flowData);
      await loadFlowList();
      alert('Fluxo salvo com sucesso!');
    } catch { alert('Falha ao salvar o fluxo.'); }
  };

  return (
    <div className="flex h-screen w-full flex-col">
      {/* Modal Novo Fluxo */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl p-6 w-80">
            <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-white">Novo Fluxo</h3>
            <input autoFocus className="w-full border rounded-md p-2 text-sm mb-4 dark:bg-gray-800 dark:border-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-blue-500" placeholder="Nome do fluxo..." value={newFlowName} onChange={e => setNewFlowName(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleCreateFlow()} />
            <div className="flex gap-2">
              <button onClick={handleCreateFlow} className="flex-1 bg-blue-600 text-white rounded-md py-2 text-sm font-medium hover:bg-blue-700">Criar</button>
              <button onClick={() => { setShowNewModal(false); setNewFlowName(''); }} className="flex-1 bg-gray-100 text-gray-700 rounded-md py-2 text-sm font-medium hover:bg-gray-200">Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="flex h-16 items-center justify-between border-b bg-white px-6 shadow-sm dark:bg-gray-900 dark:border-gray-800 shrink-0">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-gray-800 dark:text-white">Flow Builder</h1>
          <span className="text-gray-400">|</span>
          <select className="rounded-md border border-gray-300 bg-gray-50 px-3 py-1.5 text-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-blue-500" value={currentFlowId || ''} onChange={e => e.target.value && loadFlow(e.target.value)}>
            {flowList.length === 0 && <option value="">Nenhum fluxo</option>}
            {flowList.map(f => <option key={f.id} value={f.id}>{f.name}{f.is_active ? ' ✅' : ''}</option>)}
          </select>
          <button onClick={() => setShowNewModal(true)} className="rounded-md bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 flex items-center gap-1"><Plus size={14}/> Novo</button>
          {currentFlowId && !flowList.find(f => f.id === currentFlowId)?.is_active && (
            <button onClick={() => handleActivateFlow(currentFlowId)} title="Definir como fluxo ativo do bot" className="rounded-md bg-green-100 px-3 py-1.5 text-xs font-medium text-green-700 hover:bg-green-200">⚡ Ativar</button>
          )}
          {currentFlowId && flowList.find(f => f.id === currentFlowId)?.is_active && (
            <span className="text-xs text-green-600 font-semibold">✅ Ativo (bot usa este)</span>
          )}
          {currentFlowId && (
            <button onClick={() => handleDeleteFlow(currentFlowId)} className="rounded-md bg-red-100 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-200"><Trash2 size={13}/></button>
          )}
        </div>
        <div className="flex gap-3 items-center">
          <button onClick={handleAddNode} className="rounded-md bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 transition-colors">Adicionar Nó</button>
          <button onClick={handleSaveFlow} disabled={isSaving} className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow hover:bg-blue-700 transition-colors disabled:opacity-50">{isSaving ? 'Salvando...' : 'Salvar Fluxo'}</button>
        </div>
      </header>

      {/* Area principal (Editor + Sidebar) */}
      <div className="flex flex-1 overflow-hidden">
        {/* Editor Area */}
        <div className="flex-1 bg-gray-50 dark:bg-gray-950 h-full">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onEdgeClick={onEdgeClick}
            onPaneClick={onPaneClick}
            fitView
          >
            <Controls />
            <MiniMap nodeStrokeWidth={3} zoomable pannable />
            <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
          </ReactFlow>
        </div>

        {/* Sidebar de Edição */}
        {(selectedNode || selectedEdge) && (
          <div className="w-80 border-l bg-white p-6 shadow-lg dark:bg-gray-900 dark:border-gray-800 overflow-y-auto">
            
            {/* EDIÇÃO DE NÓ */}
            {selectedNode && (
              <>
                <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Editar Nó</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome do Passo (Uso Interno)</label>
                    <input 
                      type="text"
                      className="w-full rounded-md border border-gray-300 p-2 text-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                      value={selectedNode.data.label as string}
                      onChange={(e) => handleUpdateNodeLabel(e.target.value)}
                    />
                  </div>

                  {selectedNode.id !== 'node-root' && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Ação do Nó</label>
                        <select 
                          className="w-full rounded-md border border-gray-300 p-2 text-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white outline-none"
                          value={selectedNode.data.actionType as string || 'action_messages'}
                          onChange={(e) => handleUpdateNodeType(e.target.value)}
                        >
                          <option value="action_messages">Enviar Mensagem (Azul)</option>
                          <option value="action_menus">Exibir Menu (Roxo)</option>
                          <option value="action_api_calls">Chamada de API / Webhook (Vermelho)</option>
                          <option value="action_list_providers">Listar Prestadores (Ciano)</option>
                          <option value="action_handoff">Transferir p/ Humano (Laranja)</option>
                          <option value="action_google_calendar">Agendamento Google (Verde)</option>
                        </select>
                      </div>

                      {selectedNode.data.actionType === 'action_messages' && (
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Mensagem a ser enviada</label>
                            <EmojiPickerButton onSelect={(emoji) => {
                              const val = ((selectedNode.data.messageText as string) || '') + emoji;
                              setNodes((nds) => nds.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, messageText: val } } : n));
                              setSelectedNode((prev) => prev ? { ...prev, data: { ...prev.data, messageText: val } } : null);
                            }} />
                          </div>
                          <textarea 
                            className="w-full rounded-md border border-gray-300 p-2 text-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                            rows={4}
                            placeholder="Ex: Olá, bem-vindo! Como posso ajudar?"
                            value={(selectedNode.data.messageText as string) || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              setNodes((nds) => nds.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, messageText: val } } : n));
                              setSelectedNode((prev) => prev ? { ...prev, data: { ...prev.data, messageText: val } } : null);
                            }}
                          />
                        </div>
                      )}

                      {selectedNode.data.actionType === 'action_menus' && (
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Texto Principal do Menu</label>
                            <EmojiPickerButton onSelect={(emoji) => {
                              const val = ((selectedNode.data.menuText as string) || '') + emoji;
                              const opts = (selectedNode.data.menuOptions as string[]) || [];
                              const fullText = val + (opts.length > 0 ? '\n\n' + opts.map((o, i) => `${i + 1} - ${o}`).join('\n') : '');
                              setNodes((nds) => nds.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, menuText: val, messageText: fullText } } : n));
                              setSelectedNode((prev) => prev ? { ...prev, data: { ...prev.data, menuText: val, messageText: fullText } } : null);
                            }} />
                          </div>
                          <textarea 
                            className="w-full rounded-md border border-gray-300 p-2 text-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none mb-3"
                            rows={2}
                            placeholder="Ex: Olá! Como posso te ajudar hoje?"
                            value={(selectedNode.data.menuText as string) ?? (selectedNode.data.messageText as string)?.split('\n1 - ')[0] ?? ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              const opts = (selectedNode.data.menuOptions as string[]) || [];
                              const fullText = val + (opts.length > 0 ? '\n\n' + opts.map((o, i) => `${i + 1} - ${o}`).join('\n') : '');
                              setNodes((nds) => nds.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, menuText: val, messageText: fullText } } : n));
                              setSelectedNode((prev) => prev ? { ...prev, data: { ...prev.data, menuText: val, messageText: fullText } } : null);
                            }}
                          />

                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Opções de Resposta</label>
                          <div className="space-y-2 mb-4">
                            {((selectedNode.data.menuOptions as string[]) || []).map((opt, index) => (
                              <div key={index} className="flex gap-2 items-center">
                                <span className="text-xs font-bold text-gray-500 w-4">{index + 1}.</span>
                                <div className="flex-1 relative">
                                  <input 
                                    className="w-full rounded-md border border-gray-300 p-2 pr-8 text-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none"
                                    value={opt}
                                    placeholder="Ex: Falar com Vendas"
                                    onChange={(e) => {
                                      const opts = [...((selectedNode.data.menuOptions as string[]) || [])];
                                      opts[index] = e.target.value;
                                      const val = (selectedNode.data.menuText as string) || '';
                                      const fullText = val + '\n\n' + opts.map((o, i) => `${i + 1} - ${o}`).join('\n');
                                      setNodes((nds) => nds.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, menuOptions: opts, messageText: fullText } } : n));
                                      setSelectedNode((prev) => prev ? { ...prev, data: { ...prev.data, menuOptions: opts, messageText: fullText } } : null);
                                    }}
                                  />
                                  <div className="absolute right-1 top-1.5">
                                    <EmojiPickerButton onSelect={(emoji) => {
                                      const opts = [...((selectedNode.data.menuOptions as string[]) || [])];
                                      opts[index] = (opts[index] || '') + emoji;
                                      const val = (selectedNode.data.menuText as string) || '';
                                      const fullText = val + '\n\n' + opts.map((o, i) => `${i + 1} - ${o}`).join('\n');
                                      setNodes((nds) => nds.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, menuOptions: opts, messageText: fullText } } : n));
                                      setSelectedNode((prev) => prev ? { ...prev, data: { ...prev.data, menuOptions: opts, messageText: fullText } } : null);
                                    }} />
                                  </div>
                                </div>
                                <button 
                                  onClick={() => {
                                    const opts = [...((selectedNode.data.menuOptions as string[]) || [])];
                                    opts.splice(index, 1);
                                    const val = (selectedNode.data.menuText as string) || '';
                                    const fullText = val + (opts.length > 0 ? '\n\n' + opts.map((o, i) => `${i + 1} - ${o}`).join('\n') : '');
                                    setNodes((nds) => nds.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, menuOptions: opts, messageText: fullText } } : n));
                                    setSelectedNode((prev) => prev ? { ...prev, data: { ...prev.data, menuOptions: opts, messageText: fullText } } : null);
                                  }}
                                  className="text-red-500 hover:text-red-700 text-lg font-bold px-2 pb-1"
                                  title="Remover opção"
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                            
                            <button
                              onClick={() => {
                                const opts = [...((selectedNode.data.menuOptions as string[]) || []), 'Nova Opção'];
                                const val = (selectedNode.data.menuText as string) ?? (selectedNode.data.messageText as string)?.split('\n1 - ')[0] ?? '';
                                const fullText = val + '\n\n' + opts.map((o, i) => `${i + 1} - ${o}`).join('\n');
                                setNodes((nds) => nds.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, menuText: val, menuOptions: opts, messageText: fullText } } : n));
                                setSelectedNode((prev) => prev ? { ...prev, data: { ...prev.data, menuText: val, menuOptions: opts, messageText: fullText } } : null);
                              }}
                              className="w-full mt-2 rounded-md border border-dashed border-purple-400 bg-purple-50 text-purple-700 py-2 text-xs font-semibold hover:bg-purple-100 transition-colors dark:bg-purple-900/20 dark:border-purple-800 dark:text-purple-400 dark:hover:bg-purple-900/40"
                            >
                              + Adicionar Opção
                            </button>
                          </div>
                          
                          <div className="rounded-md bg-purple-50 p-3 dark:bg-gray-800 border border-purple-100 dark:border-gray-700">
                            <p className="text-xs text-purple-700 dark:text-purple-300 mb-2 font-medium">Como ramificar o fluxo:</p>
                            <p className="text-xs text-gray-600 dark:text-gray-400">
                              1. Puxe uma seta deste nó para o próximo passo.<br/>
                              2. Clique na seta que você criou.<br/>
                              3. Escolha "Exatamente Igual a" e digite o número da opção (Ex: 1).
                            </p>
                          </div>
                        </div>
                      )}

                      {selectedNode.data.actionType === 'action_list_providers' && (
                        <div className="space-y-4">
                          <div className="p-4 bg-cyan-50 border border-cyan-200 rounded-lg dark:bg-cyan-900/20 dark:border-cyan-900">
                            <h4 className="text-sm font-bold text-cyan-800 dark:text-cyan-400 mb-2">Lista Dinâmica de Prestadores</h4>
                            <p className="text-xs text-cyan-700 dark:text-cyan-500">
                              Este nó busca automaticamente todos os profissionais cadastrados e exibe como um menu para o cliente. 
                              O profissional escolhido ficará salvo na memória da conversa.
                            </p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Mensagem de Instrução</label>
                            <textarea 
                              className="w-full rounded-md border border-gray-300 p-2 text-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                              rows={2}
                              placeholder="Ex: Com qual profissional você deseja agendar?"
                              value={(selectedNode.data.messageText as string) || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                setNodes((nds) => nds.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, messageText: val } } : n));
                                setSelectedNode((prev) => prev ? { ...prev, data: { ...prev.data, messageText: val } } : null);
                              }}
                            />
                          </div>
                          <div className="rounded-md bg-gray-50 p-3 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                            <p className="text-xs text-gray-600 dark:text-gray-400">
                              <strong>Como conectar:</strong> Puxe uma seta deste nó para o nó de <strong>Agendamento Google (Verde)</strong> e deixe a seta como <em>Padrão / Qualquer Resposta</em>.
                            </p>
                          </div>
                        </div>
                      )}

                      {selectedNode.data.actionType === 'action_api_calls' && (
                        <div className="space-y-4">
                          <div className="p-3 bg-red-50 border border-red-200 rounded-lg dark:bg-red-900/20 dark:border-red-900">
                            <h4 className="text-sm font-bold text-red-800 dark:text-red-400 mb-1">Chamada de API / Webhook</h4>
                            <p className="text-xs text-red-700 dark:text-red-500">Use <code className="bg-red-100 px-1 rounded">{'{{variavel}}'}</code> no body para inserir dados capturados da conversa.</p>
                          </div>

                          <div className="grid grid-cols-3 gap-2">
                            <div className="col-span-2">
                              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Endpoint URL</label>
                              <input type="text" className="w-full rounded-md border border-gray-300 p-2 text-xs dark:bg-gray-800 dark:border-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-red-500"
                                placeholder="https://api.exemplo.com/endpoint"
                                value={(selectedNode.data.apiUrl as string) || ''}
                                onChange={(e) => { const v = e.target.value; setNodes(nds => nds.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, apiUrl: v } } : n)); setSelectedNode(p => p ? { ...p, data: { ...p.data, apiUrl: v } } : null); }}
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Método</label>
                              <select className="w-full rounded-md border border-gray-300 p-2 text-xs dark:bg-gray-800 dark:border-gray-700 dark:text-white outline-none"
                                value={(selectedNode.data.apiMethod as string) || 'POST'}
                                onChange={(e) => { const v = e.target.value; setNodes(nds => nds.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, apiMethod: v } } : n)); setSelectedNode(p => p ? { ...p, data: { ...p.data, apiMethod: v } } : null); }}>
                                <option>POST</option><option>GET</option><option>PUT</option><option>PATCH</option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Token de Autorização (Bearer)</label>
                            <input type="text" className="w-full rounded-md border border-gray-300 p-2 text-xs dark:bg-gray-800 dark:border-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-red-500"
                              placeholder="Ex: a086177b..."
                              value={(selectedNode.data.apiToken as string) || ''}
                              onChange={(e) => { const v = e.target.value; setNodes(nds => nds.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, apiToken: v } } : n)); setSelectedNode(p => p ? { ...p, data: { ...p.data, apiToken: v } } : null); }}
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Capturar Input do Usuário como Variável</label>
                            <input type="text" className="w-full rounded-md border border-gray-300 p-2 text-xs dark:bg-gray-800 dark:border-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-red-500"
                              placeholder="Ex: billing_id  (deixe vazio para não capturar)"
                              value={(selectedNode.data.apiCaptureInputAs as string) || ''}
                              onChange={(e) => { const v = e.target.value; setNodes(nds => nds.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, apiCaptureInputAs: v } } : n)); setSelectedNode(p => p ? { ...p, data: { ...p.data, apiCaptureInputAs: v } } : null); }}
                            />
                            <p className="text-xs text-gray-500 mt-1">A mensagem digitada pelo usuário será salva com esse nome e usada em <code>{'{{billing_id}}'}</code> no body.</p>
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Body (JSON)</label>
                            <textarea rows={5} className="w-full rounded-md border border-gray-300 p-2 text-xs font-mono dark:bg-gray-800 dark:border-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-red-500"
                              placeholder={'{ "billing_id": "{{billing_id}}" }'}
                              value={(selectedNode.data.apiBodyTemplate as string) || ''}
                              onChange={(e) => { const v = e.target.value; setNodes(nds => nds.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, apiBodyTemplate: v } } : n)); setSelectedNode(p => p ? { ...p, data: { ...p.data, apiBodyTemplate: v } } : null); }}
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Mensagem de Sucesso</label>
                            <textarea rows={2} className="w-full rounded-md border border-gray-300 p-2 text-xs dark:bg-gray-800 dark:border-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-red-500"
                              placeholder="Ex: Fatura enviada com sucesso para {{whatsapp}}!"
                              value={(selectedNode.data.apiResponseMessage as string) || ''}
                              onChange={(e) => { const v = e.target.value; setNodes(nds => nds.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, apiResponseMessage: v } } : n)); setSelectedNode(p => p ? { ...p, data: { ...p.data, apiResponseMessage: v } } : null); }}
                            />
                            <p className="text-xs text-gray-500 mt-1">Suporta <code>{'{{campo}}'}</code> com campos da resposta da API.</p>
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Mensagem de Erro</label>
                            <textarea rows={2} className="w-full rounded-md border border-gray-300 p-2 text-xs dark:bg-gray-800 dark:border-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-red-500"
                              placeholder="Ex: Não consegui enviar a fatura. Tente novamente."
                              value={(selectedNode.data.apiErrorMessage as string) || ''}
                              onChange={(e) => { const v = e.target.value; setNodes(nds => nds.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, apiErrorMessage: v } } : n)); setSelectedNode(p => p ? { ...p, data: { ...p.data, apiErrorMessage: v } } : null); }}
                            />
                          </div>
                        </div>
                      )}

                      {selectedNode.data.actionType === 'action_google_calendar' && (
                        <div className="space-y-4">
                          <div className="p-4 bg-green-50 border border-green-200 rounded-lg dark:bg-green-900/20 dark:border-green-900">
                            <h4 className="text-sm font-bold text-green-800 dark:text-green-400 mb-2">Integração Ativa</h4>
                            <p className="text-xs text-green-700 dark:text-green-500">
                              Este nó irá interagir automaticamente com a API do Google Agenda do cliente. 
                              O bot perguntará a data e horário desejados e confirmará o agendamento.
                            </p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Duração do Serviço (minutos)</label>
                            <select className="w-full rounded-md border border-gray-300 p-2 text-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white outline-none">
                              <option value="30">30 minutos</option>
                              <option value="60">1 hora</option>
                              <option value="120">2 horas</option>
                            </select>
                          </div>
                          <div className="rounded-md bg-gray-50 p-3 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                            <p className="text-xs text-gray-600 dark:text-gray-400">
                              As ramificações deste nó sairão para <strong>Sucesso</strong> ou <strong>Falha</strong>.
                            </p>
                          </div>
                        </div>
                      )}
                      
                      <div className="pt-4 border-t dark:border-gray-800 mt-4">
                        <button
                          onClick={handleDeleteNode}
                          className="w-full rounded-md bg-red-100 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-200 transition-colors"
                        >
                          Excluir Nó
                        </button>
                      </div>
                    </>
                  )}

                  <div className="mt-6 pt-6 border-t dark:border-gray-800">
                    <p className="text-xs text-gray-500">ID: {selectedNode.id}</p>
                  </div>
                </div>
              </>
            )}

            {/* EDIÇÃO DE ARESTA (CONEXÃO) */}
            {selectedEdge && (
              <>
                <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Editar Conexão</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tipo de Condição</label>
                    <select 
                      className="w-full rounded-md border border-gray-300 p-2 text-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white outline-none"
                      value={selectedEdge.data?.conditionType as string || 'DEFAULT'}
                      onChange={(e) => handleUpdateEdgeCondition(e.target.value, (selectedEdge.data?.conditionValue as string) || '')}
                    >
                      <option value="DEFAULT">Padrão / Qualquer Resposta</option>
                      <option value="EQUALS">Exatamente Igual a</option>
                      <option value="CONTAINS">Contém a palavra</option>
                    </select>
                  </div>

                  {selectedEdge.data?.conditionType && selectedEdge.data.conditionType !== 'DEFAULT' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Valor da Condição</label>
                      <input 
                        type="text"
                        placeholder='Ex: 1, ou "Sim"'
                        className="w-full rounded-md border border-gray-300 p-2 text-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                        value={(selectedEdge.data?.conditionValue as string) || ''}
                        onChange={(e) => handleUpdateEdgeCondition(selectedEdge.data?.conditionType as string, e.target.value)}
                      />
                    </div>
                  )}

                  <div className="pt-4 border-t dark:border-gray-800 mt-4">
                    <button
                      onClick={() => {
                        setEdges((eds) => eds.filter((e) => e.id !== selectedEdge.id));
                        setSelectedEdge(null);
                      }}
                      className="w-full rounded-md bg-red-100 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-200 transition-colors"
                    >
                      Excluir Conexão
                    </button>
                  </div>

                  <div className="mt-6 pt-6 border-t dark:border-gray-800">
                    <p className="text-xs text-gray-500">ID: {selectedEdge.id}</p>
                  </div>
                </div>
              </>
            )}

          </div>
        )}
      </div>
    </div>
  );
}
