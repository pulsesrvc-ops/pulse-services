"use client"

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import { useProviders } from '../application/use-providers';
import { useServices } from '../../services/application/use-services';
import { ServiceSelector } from './service-selector';
import { supabase } from '@/shared/lib/supabase';
import { 
  UserPlus, Trash2, Calendar, Scissors, 
  Loader2, Check, X, Plus, Edit2, Search, ChevronDown, Camera
} from 'lucide-react';
import { cn } from '@/shared/lib/utils';

export function ProvidersView() {
  const { providers, loading, addProvider, updateProvider, removeProvider } = useProviders();
  const { services } = useServices();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProviderId, setEditingProviderId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  // States for search and filter
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState('Todos');
  const [rbacRoles, setRbacRoles] = useState<{id: string, name: string}[]>([]);
  
  // Photo upload state
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Crop states
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [tempPhotoUrl, setTempPhotoUrl] = useState<string | null>(null);
  const [showCropper, setShowCropper] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    calendarId: 'primary',
    serviceIds: [] as string[],
    photoUrl: '' as string,
    username: '' as string,
    password: '' as string,
    rbacRoleId: '' as string
  });

  useEffect(() => {
    // Busca perfis RBAC disponíveis
    const token = localStorage.getItem('sessionToken');
    fetch('http://localhost:3001/api/rbac/roles', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => {
      if (Array.isArray(data)) setRbacRoles(data);
    })
    .catch(err => console.error('Erro ao buscar roles', err));
  }, []);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.addEventListener('load', () => {
      setTempPhotoUrl(reader.result as string);
      setShowCropper(true);
    });
    reader.readAsDataURL(file);
  };

  const onCropComplete = useCallback((_croppedArea: any, croppedAreaPixels: any) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const createImage = (url: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
      const image = new Image();
      image.addEventListener('load', () => resolve(image));
      image.addEventListener('error', (error) => reject(error));
      image.setAttribute('crossOrigin', 'anonymous');
      image.src = url;
    });

  const getCroppedImg = async (imageSrc: string, pixelCrop: any): Promise<Blob> => {
    const image = await createImage(imageSrc);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) throw new Error('No 2d context');

    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;

    ctx.drawImage(
      image,
      pixelCrop.x,
      pixelCrop.y,
      pixelCrop.width,
      pixelCrop.height,
      0,
      0,
      pixelCrop.width,
      pixelCrop.height
    );

    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) throw new Error('Canvas is empty');
        resolve(blob);
      }, 'image/jpeg');
    });
  };

  const handleConfirmCrop = async () => {
    try {
      if (!tempPhotoUrl || !croppedAreaPixels) return;
      const croppedBlob = await getCroppedImg(tempPhotoUrl, croppedAreaPixels);
      const file = new File([croppedBlob], 'profile.jpg', { type: 'image/jpeg' });
      
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(croppedBlob));
      setShowCropper(false);
      setTempPhotoUrl(null);
    } catch (e) {
      console.error(e);
    }
  };

  const uploadPhoto = async (file: File): Promise<string> => {
    // Converte o arquivo para base64
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        // Remove o prefixo "data:image/jpeg;base64,"
        resolve(result.split(',')[1]);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    const token = localStorage.getItem('sessionToken');
    const res = await fetch('http://localhost:3001/api/providers-upload-photo', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ base64, mimeType: file.type, fileName: 'profile.jpg' })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Erro ao fazer upload da foto');
    return data.url;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploading(true);
    try {
      let finalFormData = { ...formData };
      
      // Upload photo if selected
      if (photoFile) {
        const photoUrl = await uploadPhoto(photoFile);
        finalFormData = { ...finalFormData, photoUrl };
      }

      if (editingProviderId) {
        await updateProvider(editingProviderId, finalFormData);
      } else {
        await addProvider(finalFormData);
      }
      setShowAddForm(false);
      setEditingProviderId(null);
      setPhotoFile(null);
      setPhotoPreview(null);
      setFormData({ name: '', role: '', calendarId: 'primary', serviceIds: [], photoUrl: '', username: '', password: '', rbacRoleId: '' });
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleEdit = (provider: any) => {
    setFormData({
      name: provider.name,
      role: provider.role,
      calendarId: provider.calendarId || 'primary',
      serviceIds: provider.serviceIds || [],
      photoUrl: provider.photoUrl || '',
      username: provider.username || '',
      password: '',
      rbacRoleId: provider.rbacRoleId || ''
    });
    setPhotoPreview(provider.photoUrl || null);
    setPhotoFile(null);
    setEditingProviderId(provider.id);
    setShowAddForm(true);
  };

  if (loading && providers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-4" />
        <p className="text-gray-500">Carregando usuários...</p>
      </div>
    );
  }

  const filteredProviders = providers.filter(provider => {
    const matchesSearch = provider.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = filterRole === 'Todos' || provider.role === filterRole;
    return matchesSearch && matchesRole;
  });

  const uniqueRoles = ['Todos', ...Array.from(new Set(providers.map(p => p.role)))];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-black text-gray-900 tracking-tight">Equipe e Usuários</h2>
        <button 
          onClick={() => {
            setShowAddForm(!showAddForm);
            if (showAddForm) setEditingProviderId(null);
          }}
          className="flex items-center space-x-2 bg-[#1a73e8] text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-md"
        >
          <span>{showAddForm ? 'Cancelar' : 'Adicionar Usuário'}</span>
        </button>
      </div>

      {/* Toolbar: Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Buscar"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl leading-5 bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-all"
          />
        </div>
        
        <div className="relative min-w-[200px] w-full sm:w-auto">
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="block w-full pl-3 pr-10 py-2.5 text-base border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-xl appearance-none bg-white font-medium text-gray-700"
          >
            {uniqueRoles.map(role => (
              <option key={role} value={role}>{role === 'Todos' ? 'Filtrar por: Todos' : `Filtrar por: ${role}`}</option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
            <ChevronDown className="h-4 w-4" />
          </div>
        </div>
      </div>

      {showAddForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-[672px] p-6 md:p-8 rounded-3xl shadow-2xl animate-in slide-in-from-bottom-10 fade-in duration-300">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-black text-gray-900 tracking-tight">
                {editingProviderId ? 'Editar Usuário' : 'Novo Usuário'}
              </h3>
              <button 
                onClick={() => {
                  setShowAddForm(false);
                  setEditingProviderId(null);
                }} 
                className="text-gray-400 hover:text-red-500 p-2 bg-gray-50 hover:bg-red-50 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Photo upload section */}
              <div className="flex flex-col items-center gap-3 pb-4 border-b border-gray-100">
                <div
                  className="relative w-24 h-24 rounded-full overflow-hidden bg-[#6c7b8b] cursor-pointer group"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {photoPreview ? (
                    <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white text-3xl font-medium">
                      {formData.name ? formData.name[0].toUpperCase() : <Camera size={32} className="opacity-60" />}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera size={22} className="text-white" />
                  </div>
                </div>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors"
                >
                  {photoPreview ? 'Trocar foto' : 'Adicionar foto'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Nome do Usuário / Profissional</label>
                  <input 
                    type="text" required placeholder="Ex: Lucas Barbeiro"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Função / Cargo</label>
                  <input 
                    type="text" required placeholder="Ex: Recepcionista, Barbeiro Master"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none"
                    value={formData.role}
                    onChange={e => setFormData({...formData, role: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Perfil de Acesso (Opcional)</label>
                <select 
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none appearance-none"
                  value={formData.rbacRoleId}
                  onChange={e => setFormData({...formData, rbacRoleId: e.target.value})}
                >
                  <option value="">Nenhum Perfil de Sistema (Apenas visualização para clientes)</option>
                  {rbacRoles.map(r => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
                <p className="text-[10px] text-gray-400 ml-1">Se selecionado, define as permissões caso ele faça login na plataforma.</p>
              </div>

              {formData.rbacRoleId && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4 p-4 bg-blue-50/50 rounded-2xl border border-blue-100 animate-in fade-in zoom-in-95">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-700 uppercase tracking-wider ml-1">Nome de Usuário (Login)</label>
                    <input 
                      type="text" placeholder="Ex: lucas.barbeiro"
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none"
                      value={formData.username}
                      onChange={e => setFormData({...formData, username: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-700 uppercase tracking-wider ml-1">Senha de Acesso</label>
                    <input 
                      type="password" placeholder={editingProviderId ? "Preencha para alterar" : "Senha forte"}
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none"
                      value={formData.password}
                      onChange={e => setFormData({...formData, password: e.target.value})}
                    />
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-gray-100">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1 mb-2 block">Serviços Habilitados</label>
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                  <ServiceSelector 
                    allServices={services}
                    selectedServiceIds={formData.serviceIds}
                    onChange={(newIds) => setFormData(prev => ({ ...prev, serviceIds: newIds }))}
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => { setShowAddForm(false); setEditingProviderId(null); }}
                  className="px-6 py-3 text-sm font-bold text-gray-500 hover:text-gray-800 transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  disabled={isUploading}
                  className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold shadow-md shadow-blue-200 hover:bg-blue-700 hover:shadow-lg transition-all flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isUploading ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
                  <span>{isUploading ? 'Salvando...' : 'Salvar'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Image Cropper Modal */}
      {showCropper && tempPhotoUrl && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-[512px] rounded-3xl overflow-hidden shadow-2xl flex flex-col">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-900">Ajustar Posição da Foto</h3>
              <button onClick={() => setShowCropper(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            
            <div className="relative h-96 bg-gray-900">
              <Cropper
                image={tempPhotoUrl}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onCropComplete={onCropComplete}
                onZoomChange={setZoom}
              />
            </div>
            
            <div className="p-6 bg-white space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Zoom</label>
                <input
                  type="range"
                  value={zoom}
                  min={1}
                  max={3}
                  step={0.1}
                  aria-labelledby="Zoom"
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setShowCropper(false)}
                  className="flex-1 py-3 text-sm font-bold text-gray-500 hover:bg-gray-50 rounded-xl transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleConfirmCrop}
                  className="flex-1 py-3 bg-blue-600 text-white text-sm font-bold rounded-xl shadow-md hover:bg-blue-700 transition-all"
                >
                  Confirmar Posição
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {filteredProviders.map(provider => (
          <div key={provider.id} className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-all relative group">
            
            <div className="absolute top-4 right-4 flex space-x-2 opacity-80 group-hover:opacity-100 transition-opacity">
              <button 
                onClick={() => handleEdit(provider)}
                className="text-gray-400 hover:text-blue-600 p-1 transition-colors"
                title="Editar"
              >
                <Edit2 size={16} />
              </button>
              <button 
                onClick={() => removeProvider(provider.id)} 
                className="text-gray-400 hover:text-red-500 p-1 transition-colors"
                title="Excluir"
              >
                <Trash2 size={16} />
              </button>
            </div>

            <div className="flex flex-col items-start mb-2 mt-1">
              <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 mb-2">
                {provider.photoUrl ? (
                  <img src={provider.photoUrl} alt={provider.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-[#6c7b8b] text-white flex items-center justify-center font-medium text-lg">
                    {provider.name[0].toUpperCase()}
                  </div>
                )}
              </div>
              <h3 className="font-bold text-gray-900 text-sm leading-tight">{provider.name}</h3>
              <p className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold mt-0.5">{provider.role}</p>
            </div>
            
            <div className="space-y-2 mt-2">
              <div className="text-xs text-gray-500">
                Calendário: <span className="text-gray-700">{provider.calendarId}</span>
              </div>
              <div className="flex flex-wrap gap-1 pt-0.5">
                {provider.serviceIds.map(sid => {
                  const s = services.find(srv => srv.id === sid);
                  return s ? (
                    <span key={sid} className="px-2 py-0.5 bg-gray-100 text-gray-500 text-[10px] rounded-full font-medium border border-gray-200">
                      {s.name}
                    </span>
                  ) : null;
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
