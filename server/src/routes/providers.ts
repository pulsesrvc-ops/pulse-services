import { FastifyInstance } from 'fastify';
import { supabase } from '../lib/supabase';

export async function providersRoutes(server: FastifyInstance) {
  // POST /api/providers/upload-photo — backend faz o upload usando service_role (bypass RLS)
  server.post('/providers-upload-photo', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const { base64, mimeType, fileName } = request.body as any;

    if (!base64 || !fileName) {
      return reply.status(400).send({ message: 'base64 e fileName são obrigatórios.' });
    }

    try {
      const buffer = Buffer.from(base64, 'base64');
      const path = `${Date.now()}-${fileName}`;

      const { data, error } = await supabase.storage
        .from('provider-photos')
        .upload(path, buffer, {
          contentType: mimeType || 'image/jpeg',
          upsert: true,
        });

      if (error) return reply.status(500).send({ message: 'Erro no upload: ' + error.message });

      const { data: urlData } = supabase.storage
        .from('provider-photos')
        .getPublicUrl(data.path);

      return reply.send({ url: urlData.publicUrl });
    } catch (err: any) {
      return reply.status(500).send({ message: err.message });
    }
  });


  // GET /api/providers
  server.get('/providers', { preHandler: [(server as any).authenticate] }, async (request, reply) => {
    const tenantId = (request.user as any).tenantId;

    const { data, error } = await supabase
      .from('providers')
      .select('*')
      .eq('tenant_id', tenantId)
      .eq('is_active', true);

    if (error) return reply.status(500).send({ message: error.message });

    // Gera Signed URLs (24h) para todas as fotos em batch — contorna RLS/CORS do Storage
    const photoPaths = (data || [])
      .map(p => {
        if (!p.photo_url) return null;
        const match = p.photo_url.match(/provider-photos\/(.+)$/);
        return match ? match[1] : null;
      })
      .filter(Boolean) as string[];

    let signedUrlMap: Record<string, string> = {};
    if (photoPaths.length > 0) {
      const { data: signedData } = await supabase.storage
        .from('provider-photos')
        .createSignedUrls(photoPaths, 3600 * 24); // 24 horas

      if (signedData) {
        signedData.forEach((item: any) => {
          if (item.signedUrl) signedUrlMap[item.path] = item.signedUrl;
        });
      }
    }

    // Converte snake_case para o formato esperado pelo frontend (camelCase ou id)
    const mapped = (data || []).map(p => {
      let photoUrl = p.photo_url;
      if (p.photo_url) {
        const match = p.photo_url.match(/provider-photos\/(.+)$/);
        if (match && signedUrlMap[match[1]]) {
          photoUrl = signedUrlMap[match[1]];
        }
      }
      return {
        ...p,
        id: p.id,
        calendarId: p.calendar_id,
        serviceIds: p.service_ids,
        isActive: p.is_active,
        photoUrl,
        createdAt: p.created_at
      };
    });

    return reply.send(mapped);
  });

  // POST /api/providers
  server.post('/providers', { preHandler: [(server as any).supervisorOnly] }, async (request, reply) => {
    const data = request.body as any;
    const tenantId = (request.user as any).tenantId;
    
    const { data: newProvider, error } = await supabase
      .from('providers')
      .insert({
        tenant_id: tenantId,
        name: data.name,
        role: data.role || 'Agente',
        calendar_id: data.calendarId || 'primary',
        service_ids: data.serviceIds || [],
        schedule: data.schedule || {},
        photo_url: data.photoUrl || null,
        is_active: true
      })
      .select()
      .single();

    if (error) return reply.status(500).send({ message: error.message });
    return reply.status(201).send(newProvider);
  });

  // PUT /api/providers/:id
  server.put('/providers/:id', { preHandler: [(server as any).supervisorOnly] }, async (request, reply) => {
    const { id } = request.params as any;
    const data = request.body as any;
    const tenantId = (request.user as any).tenantId;

    const { data: updatedProvider, error } = await supabase
      .from('providers')
      .update({
        name: data.name,
        role: data.role,
        calendar_id: data.calendarId,
        service_ids: data.serviceIds,
        schedule: data.schedule,
        photo_url: data.photoUrl !== undefined ? data.photoUrl : undefined
      })
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .select()
      .single();

    if (error) return reply.status(500).send({ message: error.message });
    return reply.send(updatedProvider);
  });

  // DELETE /api/providers/:id
  server.delete('/providers/:id', { preHandler: [(server as any).supervisorOnly] }, async (request, reply) => {
    const { id } = request.params as any;
    const tenantId = (request.user as any).tenantId;

    // Em vez de deletar hard, vamos inativar ou deletar dependendo da preferência
    // Farei hard delete para manter a simplicidade do CRUD
    const { error } = await supabase
      .from('providers')
      .delete()
      .eq('id', id)
      .eq('tenant_id', tenantId);

    if (error) return reply.status(500).send({ message: error.message });
    return reply.status(204).send();
  });
}
