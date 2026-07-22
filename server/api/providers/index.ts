import { VercelRequest, VercelResponse } from '@vercel/node';
import { ProvidersController } from '../../src/presentation/controllers/ProvidersController';
import jwt from 'jsonwebtoken';
import { config } from '../../src/config';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: 'Token em falta' });
  const token = authHeader.split(' ')[1];
  
  let tenantId: string;
  try {
    const decoded = jwt.verify(token, config.jwtSecret) as any;
    tenantId = decoded.tenantId;
  } catch (err) {
    return res.status(401).json({ message: 'Token inválido' });
  }

  const controller = new ProvidersController();
  const httpRequest = { tenantId, body: req.body, query: req.query, params: req.query };

  try {
    if (req.method === 'GET') {
      const result = await controller.listProviders(httpRequest);
      return res.status(result.statusCode).json(result.data);
    }

    if (req.method === 'POST') {
      if (req.query.action === 'upload-photo') {
        const result = await controller.uploadPhoto(httpRequest);
        return res.status(result.statusCode).json(result.data);
      } else {
        const result = await controller.createProvider(httpRequest);
        return res.status(result.statusCode).json(result.data);
      }
    }

    if (req.method === 'PUT' && req.query.id) {
      httpRequest.params.id = req.query.id;
      const result = await controller.updateProvider(httpRequest);
      return res.status(result.statusCode).json(result.data);
    }

    if (req.method === 'DELETE' && req.query.id) {
      httpRequest.params.id = req.query.id;
      const result = await controller.deleteProvider(httpRequest);
      return res.status(result.statusCode).json(result.data);
    }

    return res.status(404).json({ message: 'Rota não encontrada' });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
}
