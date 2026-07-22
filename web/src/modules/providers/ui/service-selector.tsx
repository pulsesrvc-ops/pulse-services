"use client"

import React from 'react';
import { X } from 'lucide-react';
import { Service } from '../../services/domain/service.types';

interface ServiceSelectorProps {
  allServices: Service[];
  selectedServiceIds: string[];
  onChange: (newIds: string[]) => void;
}

export function ServiceSelector({ allServices, selectedServiceIds, onChange }: ServiceSelectorProps) {
  
  const handleAdd = (id: string) => {
    if (!selectedServiceIds.includes(id)) {
      onChange([...selectedServiceIds, id]);
    }
  };

  const handleRemove = (id: string) => {
    onChange(selectedServiceIds.filter(sid => sid !== id));
  };

  return (
    <div className="space-y-4">
      <label className="text-xs font-bold text-gray-400 uppercase ml-1">
        Vincular Serviços (Clique ou Arraste)
      </label>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Coluna: Disponíveis */}
        <div 
          className="bg-gray-50 p-4 rounded-2xl border-2 border-dashed border-gray-200 min-h-[150px] transition-colors hover:border-gray-300"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            const id = e.dataTransfer.getData("serviceId");
            handleRemove(id);
          }}
        >
          <h4 className="text-[10px] font-black text-gray-400 uppercase mb-3 text-center tracking-widest">Serviços Disponíveis</h4>
          <div className="flex flex-wrap gap-2">
            {allServices
              .filter(s => !selectedServiceIds.includes(s.id))
              .map(s => (
                <div
                  key={s.id}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData("serviceId", s.id)}
                  onClick={() => handleAdd(s.id)}
                  className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-medium text-gray-600 shadow-sm cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 hover:shadow-md transition-all active:scale-95"
                  title="Clique ou arraste para atribuir"
                >
                  {s.name}
                </div>
              ))}
            {allServices.filter(s => !selectedServiceIds.includes(s.id)).length === 0 && (
              <p className="text-[10px] text-gray-300 italic w-full text-center py-4">Tudo atribuído</p>
            )}
          </div>
        </div>

        {/* Coluna: Atribuídos */}
        <div 
          className="bg-blue-50/30 p-4 rounded-2xl border-2 border-dashed border-blue-200 min-h-[150px] transition-colors hover:border-blue-300"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            const id = e.dataTransfer.getData("serviceId");
            handleAdd(id);
          }}
        >
          <h4 className="text-[10px] font-black text-blue-400 uppercase mb-3 text-center tracking-widest">Serviços do Profissional</h4>
          <div className="flex flex-wrap gap-2">
            {selectedServiceIds.map(sid => {
              const s = allServices.find(srv => srv.id === sid);
              return s ? (
                <div
                  key={sid}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData("serviceId", s.id)}
                  className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-medium shadow-sm cursor-pointer hover:bg-blue-700 transition-all active:scale-95 flex items-center group"
                  title="Clique no nome ou arraste para remover"
                >
                  <span className="flex-1 mr-2" onClick={() => handleRemove(sid)}>
                    {s.name}
                  </span>
                  <button 
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemove(sid);
                    }}
                    className="hover:text-red-200 p-0.5 rounded-full hover:bg-white/10"
                  >
                    <X size={12} />
                  </button>
                </div>
              ) : null;
            })}
            {selectedServiceIds.length === 0 && (
              <p className="text-[10px] text-blue-300 italic w-full text-center py-4">Arraste aqui para vincular</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
