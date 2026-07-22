import { FlowUseCases } from '../../modules/chat/application/useCases/FlowUseCases';

export interface HttpRequest {
  tenantId: string;
  body?: any;
  params?: any;
  query?: any;
}

export interface HttpResponse {
  statusCode: number;
  data: any;
}

export class FlowController {
  private flowUseCases: FlowUseCases;

  constructor() {
    this.flowUseCases = new FlowUseCases();
  }

  async getFlows(request: HttpRequest): Promise<HttpResponse> {
    try {
      const flows = await this.flowUseCases.listFlows(request.tenantId);
      return { statusCode: 200, data: flows };
    } catch (error: any) {
      return { statusCode: 500, data: { message: 'Erro ao listar fluxos', error: error.message } };
    }
  }

  async getFlowDetails(request: HttpRequest): Promise<HttpResponse> {
    try {
      const flow = await this.flowUseCases.getFlowDetails(request.tenantId, request.params.id);
      return { statusCode: 200, data: flow };
    } catch (error: any) {
      if (error.message === 'Fluxo não encontrado.') {
        return { statusCode: 404, data: { message: error.message } };
      }
      return { statusCode: 500, data: { message: 'Erro ao buscar fluxo', error: error.message } };
    }
  }

  async createFlow(request: HttpRequest): Promise<HttpResponse> {
    try {
      const result = await this.flowUseCases.createEmptyFlow(request.tenantId, request.body.name);
      return { statusCode: 201, data: { message: 'Fluxo criado com sucesso!', flowId: result.flowId } };
    } catch (error: any) {
      return { statusCode: 500, data: { message: 'Erro ao criar fluxo', error: error.message } };
    }
  }

  async saveFlow(request: HttpRequest): Promise<HttpResponse> {
    try {
      const result = await this.flowUseCases.saveFlowNodesAndEdges(request.tenantId, request.params.id, request.body);
      return { statusCode: 200, data: { message: 'Fluxo salvo com sucesso!', flowId: result.flowId } };
    } catch (error: any) {
      if (error.message === 'Fluxo não encontrado.') {
        return { statusCode: 404, data: { message: error.message } };
      }
      return { statusCode: 500, data: { message: 'Erro ao salvar fluxo', error: error.message || JSON.stringify(error) } };
    }
  }

  async activateFlow(request: HttpRequest): Promise<HttpResponse> {
    try {
      await this.flowUseCases.activateFlow(request.tenantId, request.params.id);
      return { statusCode: 200, data: { message: 'Fluxo ativado com sucesso!' } };
    } catch (error: any) {
      return { statusCode: 500, data: { message: 'Erro ao ativar fluxo', error: error.message } };
    }
  }

  async deleteFlow(request: HttpRequest): Promise<HttpResponse> {
    try {
      await this.flowUseCases.deleteFlow(request.tenantId, request.params.id);
      return { statusCode: 200, data: { message: 'Fluxo excluído com sucesso!' } };
    } catch (error: any) {
      return { statusCode: 500, data: { message: 'Erro ao excluir fluxo', error: error.message } };
    }
  }

  async triggerFlow(request: HttpRequest): Promise<HttpResponse> {
    try {
      const { whatsapp, contextData } = request.body || {};
      if (!whatsapp) {
        return { statusCode: 400, data: { message: 'O número de whatsapp é obrigatório.' } };
      }
      const result = await this.flowUseCases.triggerFlow(request.tenantId, request.params.id, whatsapp, contextData);
      return { statusCode: 200, data: { message: 'Fluxo acionado com sucesso!', conversationId: result.conversationId } };
    } catch (error: any) {
      console.error('[FlowController - triggerFlow] Erro:', error);
      return { statusCode: 500, data: { message: 'Erro ao acionar fluxo', error: error.message } };
    }
  }
}
