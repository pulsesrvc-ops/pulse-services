import { VercelRequest, VercelResponse } from '@vercel/node';
import { RbacController } from '../../src/presentation/controllers/RbacController';
import jwt from 'jsonwebtoken';
import { config } from '../../src/config';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Configurar CORS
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

  // Auth Middleware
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

  const controller = new RbacController();
  const httpRequest = { tenantId, body: req.body, query: req.query, params: req.query };

  try {
    if (req.method === 'GET' && !req.query.userId) {
      // /api/rbac?action=roles ou permissions
      if (req.query.action === 'permissions') {
        const result = await controller.getPermissions(httpRequest);
        return res.status(result.statusCode).json(result.data);
      } else {
        const result = await controller.getRoles(httpRequest);
        return res.status(result.statusCode).json(result.data);
      }
    }

    if (req.method === 'POST') {
      const result = await controller.createRole(httpRequest);
      return res.status(result.statusCode).json(result.data);
    }

    if (req.method === 'PUT' && req.query.roleId) {
      httpRequest.params.roleId = req.query.roleId;
      const result = await controller.updateRolePermissions(httpRequest);
      return res.status(result.statusCode).json(result.data);
    }

    if (req.method === 'DELETE' && req.query.roleId) {
      httpRequest.params.roleId = req.query.roleId;
      const result = await controller.deleteRole(httpRequest);
      return res.status(result.statusCode).json(result.data);
    }

    if (req.method === 'GET' && req.query.userId) {
      httpRequest.params.userId = req.query.userId;
      const result = await controller.getUserAccess(httpRequest);
      return res.status(result.statusCode).json(result.data);
    }

    if (req.method === 'PUT' && req.query.userId) {
      httpRequest.params.userId = req.query.userId;
      const result = await controller.updateUserAccess(httpRequest);
      return res.status(result.statusCode).json(result.data);
    }

    return res.status(404).json({ message: 'Rota não encontrada' });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
}
