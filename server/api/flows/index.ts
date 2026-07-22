import type { VercelRequest, VercelResponse } from '@vercel/node';
import { FlowController, HttpRequest } from '../../src/presentation/controllers/FlowController';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // OBS: Num cenário real, você extrairia o tenantId de um token JWT validado nos headers (req.headers.authorization)
  // Como este é um arquivo de demonstração, simulamos a extração:
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ message: 'Não autorizado' });
  }
  const tenantId = 'tenant_id_from_jwt'; // Aqui iria a lógica de JWT verify

  const flowController = new FlowController();

  const httpRequest: HttpRequest = {
    tenantId,
    body: req.body,
    params: req.query, // No Vercel, paths dinâmicos vêm no query (ex: api/flows/[id].ts)
    query: req.query,
  };

  try {
    switch (req.method) {
      case 'GET':
        const responseGet = await flowController.getFlows(httpRequest);
        return res.status(responseGet.statusCode).json(responseGet.data);

      case 'POST':
        const responsePost = await flowController.createFlow(httpRequest);
        return res.status(responsePost.statusCode).json(responsePost.data);

      default:
        res.setHeader('Allow', ['GET', 'POST']);
        return res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
}
