# Arquitetura do Sistema: LM Chatbot IA

Este documento descreve a arquitetura baseada em **Domain-Driven Design (DDD)**, **Clean Architecture** e princípios fundamentais como **DRY** (Don't Repeat Yourself) aplicados ao projeto. A arquitetura visa garantir escalabilidade, testabilidade e separação clara de responsabilidades, alinhando o Backend (Fastify) com o Frontend (Next.js).

## 1. Visão Geral da Arquitetura

O sistema adota uma divisão por **Módulos (Features)**. Cada módulo encapsula uma funcionalidade específica de ponta a ponta.

```text
/src/modules/<nome-do-modulo>/
├── domain/           # Entidades e Regras de Negócio (Isoladas de tecnologia externa)
├── application/      # Casos de Uso (O que o sistema faz: Commands e Queries)
├── infrastructure/   # Integrações externas (Banco de Dados, APIs, etc.)
└── presentation/     # (Apenas Backend) Rotas e Controladores (HTTP/Sockets)
    ui/               # (Apenas Frontend) Componentes React / Telas
```

---

## 2. Princípios e Padrões Aplicados

### A. Entities (Entidades) - *Domain Layer*
Entidades representam objetos centrais do domínio do problema. Elas possuem uma **Identidade Única (ID)** e protegem suas próprias regras de negócio.
- **Exemplo:** A classe `Conversation`.
- **Regra:** Uma rota não muda o status da conversa para 'HUMANO' alterando o JSON diretamente. Em vez disso, ela chama `conversation.assignToAgent(agentId)`. A entidade valida se a conversa não está encerrada antes de aceitar a mudança.

### B. Command Pattern (Casos de Uso) - *Application Layer*
Em vez de ter arquivos de rotas (`conversations.ts`) gigantescos, o sistema isola cada ação em um **Command**.
- Cada classe Command (ex: `AssignConversationCommand`) tem **apenas uma responsabilidade**.
- O fluxo de um Command é simples: 
  1. Busca a entidade através do Repositório.
  2. Executa a ação na entidade.
  3. Salva a entidade atualizada de volta via Repositório.

### C. Repository Pattern (Inversão de Dependência) - *Infrastructure Layer*
A camada de aplicação e o domínio **não conhecem o banco de dados** (ex: Supabase, SQL, MongoDB). Eles conhecem apenas uma "Interface" (contrato), como `IConversationRepository`.
- **Vantagem:** O código de regra de negócio fica blindado. Se o banco mudar de Supabase para MySQL no futuro, apenas o arquivo `SupabaseConversationRepository.ts` precisa ser recriado.

### D. DRY (Don't Repeat Yourself) - *Shared Layer*
O código que pode ser reutilizado entre vários módulos reside na pasta `shared/`.
- **`shared/core/Entity.ts`**: Evita reescrever a lógica de criação de IDs e tipagem de propriedades para cada nova entidade no sistema.
- **`shared/errors`**: Centraliza os tipos de erro da aplicação, garantindo que o retorno HTTP da API seja consistente em todos os lugares.

---

## 3. Exemplo Prático: Módulo de Chat (Backend)

O fluxo completo para um agente assumir uma conversa:

1. **Apresentação (HTTP)**: A rota `POST /conversas/:id/assumir` recebe a requisição e extrai os dados (Controller).
2. **Aplicação (Command)**: O controller instancia o `AssignConversationCommand` passando a interface do repositório. O Command inicia sua execução.
3. **Infraestrutura (Repositório - Busca)**: O Command chama `repo.findById(id)`. A infraestrutura faz a chamada real ao Supabase e remonta o dado retornando um objeto `Conversation` rico.
4. **Domínio (Entidade)**: O Command chama `conversation.assignToAgent(agenteId)`. A entidade valida as regras internamente.
5. **Infraestrutura (Repositório - Salvar)**: O Command chama `repo.save(conversation)`, persistindo as atualizações no Supabase.

---

## 4. Alinhamento com o Frontend

O Frontend e o Backend refletem exatamente o mesmo vocabulário (Linguagem Ubíqua).
Se no Backend temos um módulo de `chat` com `application/use-cases`, no Frontend também temos `modules/chat/application/use-chat.ts`. 

Essa simetria reduz drasticamente a curva de aprendizado. Para entender como o chat funciona no banco de dados, você navega para o backend (`server/.../chat`). Para entender como funciona na tela, você navega para a exata mesma estrutura de pastas no frontend (`web/.../chat`).
