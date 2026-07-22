import { FastifyInstance } from 'fastify';
import axios from 'axios';
import { config } from '../config';

const LM_API_URL    = 'https://lmcursosdetransito.com.br/manager/api/send-invoice-whatsapp';
const LM_API_TOKEN  = 'a086177bafe5728892ac0b8c3d9b33ad26a0c6f921f519800889f2d6c1887e67';
const VALID_TOKEN   = 'a086177bafe5728892ac0b8c3d9b33ad26a0c6f921f519800889f2d6c1887e67';

// O PHONE_NUMBER_ID do número Meta deve estar no .env
const META_PHONE_ID = process.env.WHATSAPP_PHONE_NUMBER_ID || '';

export async function invoiceRoutes(server: FastifyInstance) {
  /**
   * POST /api/send-invoice-whatsapp
   * Body: { billing_id: number }
   *
   * 1. Busca dados da fatura na API da LM
   * 2. Envia mensagem de texto com o link pelo Meta Cloud API
   * 3. Envia o PDF como documento pelo Meta Cloud API
   */
  server.post(
    '/send-invoice-whatsapp',
    async (request, reply) => {
      // ── Valida token estático ────────────────────────────────────────────────
      const authHeader = (request.headers['authorization'] || '') as string;
      const token = authHeader.replace(/^Bearer\s+/i, '').trim();
      if (token !== VALID_TOKEN) {
        return reply.status(401).send({ success: false, error: 'Token de autorização inválido ou ausente.' });
      }

      const body = request.body as { billing_id?: number };

      if (!body.billing_id) {
        return reply.status(400).send({ success: false, error: 'Campo "billing_id" é obrigatório.' });
      }

      // ── 1. Busca dados na API da LM ─────────────────────────────────────────
      let lmData: {
        success: boolean;
        billing_id: number;
        school_name: string;
        whatsapp: string;
        pdf_base64: string;
        pdf_filename: string;
        invoice_url: string;
      };

      try {
        const lmResp = await axios.post(
          LM_API_URL,
          { billing_id: body.billing_id },
          {
            headers: {
              Authorization: `Bearer ${LM_API_TOKEN}`,
              'Content-Type': 'application/json',
            },
            timeout: 30_000,
          }
        );
        lmData = lmResp.data;
      } catch (err: any) {
        const status = err?.response?.status || 500;
        const errMsg = err?.response?.data?.error || err.message;
        console.error('[InvoiceRoute] Erro ao buscar fatura na API LM:', errMsg);
        return reply.status(status).send({ success: false, error: errMsg });
      }

      if (!lmData.success) {
        return reply.status(422).send({ success: false, error: 'API LM retornou success=false.' });
      }

      const { whatsapp, school_name, pdf_base64, pdf_filename, invoice_url } = lmData;

      const metaUrl = `https://graph.facebook.com/v19.0/${META_PHONE_ID}/messages`;
      const metaHeaders = {
        Authorization: `Bearer ${config.whatsappAccessToken}`,
        'Content-Type': 'application/json',
      };

      const errors: string[] = [];

      // ── 2. Envia mensagem de texto com link ──────────────────────────────────
      try {
        await axios.post(
          metaUrl,
          {
            messaging_product: 'whatsapp',
            to: whatsapp,
            type: 'text',
            text: {
              body: `Olá, ${school_name}! Segue o link da sua fatura:\n${invoice_url}`,
            },
          },
          { headers: metaHeaders, timeout: 15_000 }
        );
        console.log(`[InvoiceRoute] Mensagem de texto enviada para ${whatsapp}`);
      } catch (err: any) {
        const msg = err?.response?.data?.error?.message || err.message;
        console.error('[InvoiceRoute] Erro ao enviar texto Meta:', msg);
        errors.push(`Texto: ${msg}`);
      }

      // ── 3. Faz upload do PDF para a Meta e envia como documento ─────────────
      try {
        // 3a. Upload do PDF via multipart/form-data
        const FormData = (await import('form-data')).default;
        const form = new FormData();
        const pdfBuffer = Buffer.from(pdf_base64, 'base64');
        form.append('file', pdfBuffer, { filename: pdf_filename, contentType: 'application/pdf' });
        form.append('messaging_product', 'whatsapp');
        form.append('type', 'application/pdf');

        const uploadUrl = `https://graph.facebook.com/v19.0/${META_PHONE_ID}/media`;
        const uploadResp = await axios.post(uploadUrl, form, {
          headers: {
            Authorization: `Bearer ${config.whatsappAccessToken}`,
            ...form.getHeaders(),
          },
          timeout: 60_000,
        });

        const mediaId: string = uploadResp.data.id;
        console.log(`[InvoiceRoute] PDF enviado para Meta Media, media_id=${mediaId}`);

        // 3b. Envia o documento usando o media_id
        await axios.post(
          metaUrl,
          {
            messaging_product: 'whatsapp',
            to: whatsapp,
            type: 'document',
            document: {
              id: mediaId,
              filename: pdf_filename,
              caption: 'Fatura - LM Cursos de Trânsito',
            },
          },
          { headers: metaHeaders, timeout: 15_000 }
        );
        console.log(`[InvoiceRoute] Documento enviado para ${whatsapp}`);
      } catch (err: any) {
        const msg = err?.response?.data?.error?.message || err.message;
        console.error('[InvoiceRoute] Erro ao enviar PDF Meta:', msg);
        errors.push(`PDF: ${msg}`);
      }


      if (errors.length > 0) {
        return reply.status(207).send({
          success: false,
          billing_id: body.billing_id,
          whatsapp,
          errors,
        });
      }

      return reply.status(200).send({
        success: true,
        billing_id: body.billing_id,
        whatsapp,
        school_name,
        invoice_url,
      });
    }
  );
}
