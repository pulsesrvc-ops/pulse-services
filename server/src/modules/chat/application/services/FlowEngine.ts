import { Conversation } from '../../domain/entities/Conversation';
import { IFlowRepository, FlowNode, FlowEdge } from '../../domain/repositories/IFlowRepository';
import { IConversationRepository } from '../../domain/repositories/IConversationRepository';
import { WhatsAppService } from '../../../../services/WhatsAppService'; // Vamos refatorar isso melhor no futuro, por enquanto injetamos para enviar mensagem

export class FlowEngine {
  constructor(
    private flowRepo: IFlowRepository,
    private conversationRepo: IConversationRepository,
    private whatsappService: WhatsAppService
  ) {}

  async processMessage(conversationId: string, tenantId: string, incomingText: string): Promise<void> {
    console.log(`[FlowEngine] processMessage chamado para Convo: ${conversationId}, Tenant: ${tenantId}, Texto: ${incomingText}`);
    const conversation = await this.conversationRepo.findById(conversationId, tenantId);
    console.log(`[FlowEngine] Conversa carregada do repositório: ${conversation ? 'Sucesso' : 'Falha'}`);
    if (!conversation) return;

    // Se estiver falando com humano, a IA (Motor de Fluxo) não interfere
    console.log(`[FlowEngine] Estado da Conversa: Status=${conversation.status}, Flow=${conversation.activeFlowId}, Node=${conversation.currentNodeId}`);
    
    if (conversation.status === 'HUMANO') return;

    let currentNode: FlowNode | null = null;

    // 1. Inicialização do Fluxo (Se não tiver fluxo ativo ou não tiver nó atual)
    if (!conversation.activeFlowId || !conversation.currentNodeId) {
      console.log(`[FlowEngine] Iniciando/Reiniciando fluxo para tenant: ${tenantId}`);
      const defaultFlowId = await this.flowRepo.getDefaultFlowId(tenantId);
      if (!defaultFlowId) {
        console.error(`[FlowEngine] ERRO: Nenhum fluxo ativo encontrado para tenant ${tenantId}`);
        return;
      }
      
      const rootNode = await this.flowRepo.getRootNode(defaultFlowId);
      if (!rootNode) {
        console.error(`[FlowEngine] ERRO: Nó root não encontrado para o fluxo ${defaultFlowId}`);
        return;
      }

      console.log(`[FlowEngine] Root encontrado: ${rootNode.id}. Buscando conexões...`);
      conversation.props.activeFlowId = defaultFlowId;
      
      const rootEdges = await this.flowRepo.getEdges(rootNode.id);
      console.log(`[FlowEngine] Encontradas ${rootEdges.length} conexões saindo do root.`);

      if (rootEdges.length > 0) {
        const firstActionNode = await this.flowRepo.getNode(rootEdges[0].targetNodeId);
        if (firstActionNode) {
          console.log(`[FlowEngine] Avançando para o primeiro nó de ação: ${firstActionNode.id} (${firstActionNode.actionType})`);
          currentNode = firstActionNode;
          await this.executeNodeAction(currentNode, conversation);
          conversation.props.currentNodeId = currentNode.id;
          await this.conversationRepo.save(conversation);
          return;
        }
      }

      conversation.props.currentNodeId = rootNode.id;
      await this.conversationRepo.save(conversation);
      return;
    }

    // 2. Avaliação de Input do Usuário
    if (conversation.currentNodeId) {
      console.log(`[FlowEngine] Continuando conversa do nó: ${conversation.currentNodeId}`);
      currentNode = await this.flowRepo.getNode(conversation.currentNodeId);
      if (!currentNode) return;

      const edges = await this.flowRepo.getEdges(currentNode.id);
      
      // Avalia qual edge seguir baseado na mensagem do usuário
      const nextEdge = this.evaluateEdges(edges, incomingText);

      if (nextEdge) {
        const nextNode = await this.flowRepo.getNode(nextEdge.targetNodeId);
        if (nextNode) {
          // Guarda o input do usuário no contexto para uso em action_api_calls
          (conversation.props as any)._lastInput = incomingText;
          // Transição
          conversation.props.currentNodeId = nextNode.id;
          await this.executeNodeAction(nextNode, conversation);
          await this.conversationRepo.save(conversation);
        }
      } else {
        // Fallback: Se o usuário não digitou uma opção válida
        // Podemos reenviar a ação do nó atual (ex: reexibir o menu)
        await this.executeNodeAction(currentNode, conversation);
      }
    }
  }

  // Novo método para disparo ativo (via Cron ou API externa)
  async startFlowProgrammatically(conversationId: string, tenantId: string, flowId: string, contextData?: any): Promise<void> {
    console.log(`[FlowEngine] Disparo ativo para Convo: ${conversationId}, Flow: ${flowId}`);
    const conversation = await this.conversationRepo.findById(conversationId, tenantId);
    if (!conversation) {
      console.error(`[FlowEngine] Conversa não encontrada para disparo.`);
      return;
    }

    // Injeta dados do cron (ex: billing_id) no contexto do bot para uso no fluxo
    if (contextData) {
      for (const [key, value] of Object.entries(contextData)) {
        conversation.updateContext(key, value);
      }
    }

    const rootNode = await this.flowRepo.getRootNode(flowId);
    if (!rootNode) return;

    conversation.props.activeFlowId = flowId;
    
    const rootEdges = await this.flowRepo.getEdges(rootNode.id);
    if (rootEdges.length > 0) {
      const firstActionNode = await this.flowRepo.getNode(rootEdges[0].targetNodeId);
      if (firstActionNode) {
        await this.executeNodeAction(firstActionNode, conversation);
        conversation.props.currentNodeId = firstActionNode.id;
        await this.conversationRepo.save(conversation);
        return;
      }
    }

    conversation.props.currentNodeId = rootNode.id;
    await this.conversationRepo.save(conversation);
  }


  private evaluateEdges(edges: FlowEdge[], input: string): FlowEdge | undefined {
    const normalizedInput = input.trim().toLowerCase();

    // Primeiro tenta encontrar correspondências exatas ou patterns
    for (const edge of edges) {
      if (edge.conditionType === 'EQUALS' && edge.conditionValue) {
        if (normalizedInput === edge.conditionValue.toLowerCase()) return edge;
      }
      if (edge.conditionType === 'CONTAINS' && edge.conditionValue) {
        if (normalizedInput.includes(edge.conditionValue.toLowerCase())) return edge;
      }
      // Adicionar lógicas de REGEX aqui no futuro
    }

    // Se nenhuma exata bater, busca a edge de DEFAULT (Fallback do menu)
    return edges.find(e => e.conditionType === 'DEFAULT');
  }

  private async executeNodeAction(node: FlowNode, conversation: Conversation): Promise<void> {
    switch (node.actionType) {
      case 'action_messages':
        const messageAction = await this.flowRepo.getActionMessage(node.actionId);
        if (messageAction) {
          // Envia a mensagem via WhatsApp (O Supabase Realtime cuidará de atualizar a tela)
          await this.whatsappService.sendAndLogMessage(
            conversation.id,
            conversation.clientPhone,
            messageAction.text,
            'ia'
          );
        }
        break;

      case 'action_handoff':
        // Ação de transbordo: IA passa para humano
        conversation.props.status = 'FILA';
        await this.whatsappService.sendAndLogMessage(
          conversation.id,
          conversation.clientPhone,
          'Aguarde um momento, um de nossos atendentes já vai falar com você.',
          'ia'
        );
        break;

      case 'action_api_calls':
        const apiAction = await this.flowRepo.getActionApiCall(node.actionId);
        if (!apiAction) {
          console.error(`[FlowEngine] action_api_calls ${node.actionId} não encontrado.`);
          break;
        }

        // 1. Captura input do usuário como variável de contexto (se configurado)
        //    OBS: incomingText chega via processMessage mas precisamos acessá-lo aqui.
        //    Usamos conversation.props._lastInput como passagem temporária.
        if (apiAction.captureInputAs) {
          const lastInput = (conversation.props as any)._lastInput as string | undefined;
          if (lastInput) {
            conversation.updateContext(apiAction.captureInputAs, lastInput);
          }
        }

        // 2. Interpola o body template com o contextData da conversa
        const resolveTemplate = (template: Record<string, any> | undefined, ctx: Record<string, any>) => {
          if (!template) return {};
          const json = JSON.stringify(template);
          const resolved = json.replace(/\{\{(\w+)\}\}/g, (_match: string, key: string) => {
            return ctx[key] !== undefined ? String(ctx[key]) : '';
          });
          try { return JSON.parse(resolved); } catch { return template; }
        };

        const resolvedBody = resolveTemplate(apiAction.bodyTemplate, conversation.contextData || {});

        // 3. Executa a chamada HTTP
        try {
          const axios = (await import('axios')).default;
          const headers: Record<string, string> = { 'Content-Type': 'application/json' };
          if (apiAction.authToken) headers['Authorization'] = `Bearer ${apiAction.authToken}`;

          const resp = await axios({
            method: apiAction.method,
            url: apiAction.url,
            headers,
            data: apiAction.method !== 'GET' ? resolvedBody : undefined,
            params: apiAction.method === 'GET' ? resolvedBody : undefined,
            timeout: 30_000,
          });

          // Interpola mensagem de sucesso com campos da resposta da API
          let successMsg = apiAction.responseMessage;
          if (resp.data && typeof resp.data === 'object') {
            successMsg = successMsg.replace(/\{\{(\w+)\}\}/g, (_m: string, k: string) => {
              return resp.data[k] !== undefined ? String(resp.data[k]) : '';
            });
          }

          console.log(`[FlowEngine] API Call ${apiAction.url} → ${resp.status}`);
          await this.whatsappService.sendAndLogMessage(
            conversation.id,
            conversation.clientPhone,
            successMsg,
            'ia'
          );
        } catch (err: any) {
          const errDetail = err?.response?.data?.error || err.message;
          console.error(`[FlowEngine] Erro na API Call ${apiAction.url}:`, errDetail);
          await this.whatsappService.sendAndLogMessage(
            conversation.id,
            conversation.clientPhone,
            apiAction.errorMessage,
            'ia'
          );
        }
        break;

      
      case 'action_menus':
        const menuAction = await this.flowRepo.getActionMenu(node.actionId);
        if (menuAction) {
          // Concatena o menu em uma única mensagem de texto (Padrão WhatsApp sem Interactive Messages por enquanto)
          let menuMessage = '';
          if (menuAction.headerText) menuMessage += `*${menuAction.headerText}*\n\n`;
          menuMessage += menuAction.bodyText;
          if (menuAction.options && menuAction.options.length > 0) {
            menuMessage += '\n\n' + menuAction.options.map((opt: string, i: number) => `${i + 1} - ${opt}`).join('\n');
          }
          if (menuAction.footerText) menuMessage += `\n\n_${menuAction.footerText}_`;

          await this.whatsappService.sendAndLogMessage(
            conversation.id,
            conversation.clientPhone,
            menuMessage,
            'ia'
          );
        }
        break;

      case 'action_google_calendar':
        console.log(`[FlowEngine] Iniciando fluxo de Agendamento Google para conversa ${conversation.id}`);
        // 1. O motor deve perguntar ao cliente qual a data/hora preferida (ou acionar a LLM para extrair isso)
        // 2. Com a data/hora, consultar a infraestrutura (GoogleCalendarProvider) via CheckAvailabilityQuery
        // 3. Confirmar e executar o ScheduleEventCommand usando o token do tenant atual.
        await this.whatsappService.sendAndLogMessage(
          conversation.id,
          conversation.clientPhone,
          'Para quando você gostaria de agendar? (Integração Google Agenda ativada)',
          'ia'
        );
        break;

      case 'action_list_providers':
        console.log(`[FlowEngine] Listando prestadores dinamicamente para conversa ${conversation.id}`);
        // Aqui o motor faria um fetch real no banco: await this.providerRepo.findAll(conversation.tenantId)
        // Como exemplo, simulamos a resposta. O usuário vai selecionar e a engine salvará o providerId na memória da conversa.
        const mockProviders = [
          { id: '1', name: 'Binha' },
          { id: '2', name: 'Lauryn' },
          { id: '3', name: 'Titela' }
        ];
        
        let providerMenu = 'Com qual profissional você deseja agendar?\n\n';
        providerMenu += mockProviders.map((p, i) => `${i + 1} - ${p.name}`).join('\n');

        await this.whatsappService.sendAndLogMessage(
          conversation.id,
          conversation.clientPhone,
          providerMenu,
          'ia'
        );
        // Colocaria o status em "AGUARDANDO_PROVIDER" ou atualizaria o context da conversa na próxima iteração
        break;
    }
  }
}
