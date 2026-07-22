"use client"

import React, { useState, useEffect, useRef } from 'react';
import { useChat } from '../application/use-chat';
import { cn } from '@/shared/lib/utils';
import { 
  Send, Phone, MessageCircle, Bot, User, Clock, 
  UserCheck, RotateCcw, CheckCircle2, ChevronLeft,
  Loader2, AlertCircle
} from 'lucide-react';

export function ChatView() {
  const { 
    phones, selectedPhone, setSelectedPhone,
    conversations, selectedChat, setSelectedChat,
    messages, status, setStatus, sendMessage,
    assumir, devolver, finalizar, loading, error
  } = useChat();

  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendMessage(inputText);
    setInputText('');
  };

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-white rounded-2xl border border-gray-200 shadow-sm">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
        <p className="text-gray-500 font-medium">Carregando conversas...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-white rounded-2xl border border-gray-200 shadow-sm p-8 text-center">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4 opacity-20" />
        <h3 className="text-xl font-bold text-gray-800 mb-2">Ops! Algo deu errado</h3>
        <p className="text-gray-500 max-w-[448px]">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-xl font-bold shadow-lg hover:bg-blue-700 transition-all"
        >
          Tentar Novamente
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-full bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Coluna 1: Lista de Conversas */}
      <div className={cn(
        "w-full md:w-80 lg:w-96 flex flex-col border-r border-gray-100",
        selectedChat ? "hidden md:flex" : "flex"
      )}>
        <div className="p-4 border-b border-gray-50 space-y-3">
          <h2 className="text-xl font-bold text-gray-800">Conversas</h2>
          
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <select 
              value={selectedPhone}
              onChange={(e) => setSelectedPhone(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-400"
            >
              {phones.length > 0 ? (
                phones.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.verified_name} ({p.display_phone_number})
                  </option>
                ))
              ) : (
                <option value="">Nenhum número disponível</option>
              )}
            </select>
          </div>

          <div className="flex bg-gray-100 p-1 rounded-xl overflow-x-auto no-scrollbar">
            {(['IA', 'FILA', 'HUMANO', 'CLOSED'] as const).map(s => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={cn(
                  "flex-1 py-1.5 px-2 text-[10px] font-bold rounded-lg transition-all whitespace-nowrap",
                  status === s ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
                )}
              >
                {s === 'HUMANO' ? 'MINHAS' : s === 'CLOSED' ? 'FINALIZADAS' : s}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 p-8 text-center">
              <MessageCircle size={48} className="mb-4 opacity-20" />
              <p className="text-sm italic">Nenhuma conversa encontrada.</p>
            </div>
          ) : (
            conversations.map(chat => (
              <button
                key={chat.id}
                onClick={() => setSelectedChat(chat)}
                className={cn(
                  "w-full p-4 flex items-start space-x-3 border-b border-gray-50 hover:bg-gray-50 transition-colors text-left",
                  selectedChat?.id === chat.id && "bg-blue-50 border-l-4 border-l-blue-500"
                )}
              >
                <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex-shrink-0 flex items-center justify-center font-bold">
                  {chat.contactName[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline">
                    <h3 className="font-bold text-gray-800 truncate">{chat.contactName}</h3>
                    <span className="text-[10px] text-gray-400">
                      {new Date(chat.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 truncate mt-0.5">{chat.lastMessage || 'Sem mensagens'}</p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Coluna 2: Janela de Chat */}
      <div className={cn(
        "flex-1 flex flex-col bg-gray-50",
        !selectedChat ? "hidden md:flex items-center justify-center text-gray-400" : "flex"
      )}>
        {!selectedChat ? (
          <div className="text-center p-8">
            <MessageCircle size={64} className="mx-auto mb-4 opacity-10" />
            <h3 className="text-xl font-medium text-gray-600">Selecione um atendimento</h3>
          </div>
        ) : (
          <>
            <header className="p-4 bg-white border-b border-gray-100 flex items-center justify-between shadow-sm z-10">
              <div className="flex items-center space-x-3">
                <button onClick={() => setSelectedChat(null)} className="md:hidden p-2 -ml-2 text-gray-500">
                  <ChevronLeft size={24} />
                </button>
                <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold shadow-md">
                  {selectedChat.contactName[0]}
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">{selectedChat.contactName}</h3>
                  <div className="flex items-center text-[10px] text-gray-400 space-x-2">
                    <span className="flex items-center"><Bot size={10} className="mr-1" /> {selectedChat.status}</span>
                  </div>
                </div>
              </div>

              {/* Botões de Ação */}
              <div className="flex items-center space-x-2">
                {selectedChat.status !== 'HUMANO' && selectedChat.status !== 'CLOSED' && (
                  <button 
                    onClick={assumir}
                    className="flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 shadow-md transition-all active:scale-95 text-xs font-bold"
                  >
                    <UserCheck size={16} />
                    <span>Assumir</span>
                  </button>
                )}
                {selectedChat.status === 'HUMANO' && (
                  <>
                    <button 
                      onClick={devolver}
                      className="flex items-center space-x-2 px-3 py-2 bg-orange-500 text-white rounded-xl hover:bg-orange-600 shadow-md transition-all active:scale-95 text-xs font-bold"
                    >
                      <RotateCcw size={16} />
                      <span>Para a Fila</span>
                    </button>
                    <button 
                      onClick={finalizar}
                      className="flex items-center space-x-2 px-3 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 shadow-md transition-all active:scale-95 text-xs font-bold"
                    >
                      <CheckCircle2 size={16} />
                      <span>Finalizar</span>
                    </button>
                  </>
                )}
              </div>
            </header>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
              {messages.map((msg, i) => {
                const isClient = (msg.sender as string) === 'client' || msg.sender === 'user';
                return (
                  <div 
                    key={i}
                    className={cn(
                      "flex w-full",
                      isClient ? "justify-start" : "justify-end"
                    )}
                  >
                    <div 
                      className={cn(
                        "flex flex-col max-w-[75%] shadow-sm text-sm relative",
                        isClient
                          ? "bg-white text-gray-800 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm" 
                          : "bg-blue-600 text-white rounded-2xl rounded-tr-none shadow-blue-200",
                        msg.type === 'image' ? "p-1.5" : "px-4 py-2.5"
                      )}
                    >
                      {msg.type === 'image' ? (
                        <div className="space-y-2">
                          <img 
                            src={msg.text} 
                            alt="Imagem" 
                            className="rounded-xl max-h-64 object-cover cursor-pointer hover:brightness-95 transition-all"
                            onClick={() => window.open(msg.text, '_blank')}
                          />
                          {msg.text.includes('whatsapp') && !msg.text.startsWith('http') && (
                            <p className="text-[10px] opacity-70 italic px-2 pb-1">Anexo de mídia</p>
                          )}
                        </div>
                      ) : (msg.type as string) === 'pdf' ? (
                        <div className="flex items-center space-x-3 p-2 bg-black/5 rounded-xl">
                          <div className="p-2 bg-red-100 text-red-600 rounded-lg">
                            <Clock size={20} /> {/* Placeholder for PDF icon */}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold truncate">Documento PDF</p>
                            <a href={msg.text} target="_blank" className="text-xs underline opacity-70">Visualizar arquivo</a>
                          </div>
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                      )}
                      
                      <span className={cn(
                        "text-[10px] mt-1 self-end font-medium opacity-60 px-1",
                        isClient ? "text-gray-400" : "text-blue-100"
                      )}>
                        {(msg as any).time || (msg as any).timestamp ? new Date((msg as any).time || (msg as any).timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </span>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {selectedChat.status === 'HUMANO' ? (
              <form onSubmit={handleSend} className="p-4 bg-white border-t border-gray-100">
                <div className="flex items-center space-x-2 bg-gray-50 p-2 rounded-2xl border border-gray-200 shadow-inner">
                  <input 
                    type="text" 
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Digite sua mensagem..."
                    className="flex-1 bg-transparent border-none outline-none px-2 py-1 text-sm text-gray-700"
                  />
                  <button 
                    type="submit"
                    disabled={!inputText.trim()}
                    className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center hover:bg-blue-700 disabled:bg-gray-300 transition-all active:scale-95 shadow-md"
                  >
                    <Send size={18} />
                  </button>
                </div>
              </form>
            ) : (
              <footer className="p-4 bg-gray-100 text-center text-xs text-gray-500 font-medium">
                {selectedChat.status === 'CLOSED' ? 'Esta conversa foi finalizada.' : 'Assuma o controle para enviar mensagens.'}
              </footer>
            )}
          </>
        )}
      </div>
    </div>
  );
}
