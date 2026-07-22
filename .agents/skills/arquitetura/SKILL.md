---
name: arquitetura-agnostica
description: Ativada para criar qualquer novo CRUD, rotas, endpoints ou serviços backend. Força a arquitetura Hexagonal e as melhores práticas do Supabase e Serverless.
---

# Diretrizes de Arquitetura (Serverless + Dedicado)

Sempre que você for solicitado a **criar um novo CRUD, adicionar uma nova rota, refatorar um endpoint existente ou criar um novo serviço backend**, você deve obrigatoriamente seguir a seguinte estrutura de **Clean Architecture**:

## 1. Proibição de Acoplamento HTTP no Domínio e Aplicação
- É TERMINANTEMENTE PROIBIDO importar ou utilizar objetos como `FastifyRequest`, `FastifyReply`, `VercelRequest` ou `VercelResponse` em qualquer arquivo dentro das pastas `server/src/modules/` (Application/Domain/Infrastructure).
- Os Use Cases / Services devem receber exclusivamente primitivos, arrays, ou objetos JavaScript (DTOs).

## 2. A Regra do Controller Agnóstico
- Toda nova lógica de rota DEVE passar por um Controller dentro de `server/src/presentation/controllers/`.
- O Controller não sabe onde está rodando. Ele deve sempre receber uma interface padronizada, exemplo:
  ```typescript
  export interface HttpRequest {
    tenantId: string;
    body?: any;
    params?: any;
    query?: any;
  }
  ```
- O Controller deve SEMPRE retornar um objeto no padrão: `{ statusCode: number, data: any }`.

## 3. Os Adaptadores (Entrypoints)
- As pastas `routes/` (Fastify) e `api/` (Vercel Serverless) servem EXCLUSIVAMENTE como adaptadores.
- **Não escreva lógica de negócios nos adaptadores.** Eles devem apenas:
  1. Extrair os dados da requisição original (ex: `req.body`, `req.user`).
  2. Montar o objeto `HttpRequest`.
  3. Instanciar o Controller e chamar o método correspondente.
  4. Devolver a resposta usando os métodos do framework (`reply.send(...)` ou `res.json(...)`).

## 4. Banco de Dados e Conexões
- Continue utilizando a API do Supabase via HTTP (SDK `@supabase/supabase-js`) na camada `infrastructure`.
- O uso de drivers TCP diretos (como Pool do Postgres) ou ORMs pesados só é permitido em serviços paralelos onde haja certeza de que não rodarão em Serverless, ou se configurados com PgBouncer. Para este projeto, foque sempre em usar o Supabase Client.

## 5. Melhores Práticas do Supabase (Obrigatório)
- **Frontend Seguros:** O Frontend (`web/`) DEVE acessar o Supabase usando APENAS a chave pública/anon (`NEXT_PUBLIC_SUPABASE_ANON_KEY`). NUNCA exponha a Service Role.
- **Backend Administrativo:** O Backend (`server/`) DEVE usar a `SUPABASE_SERVICE_ROLE_KEY` para gerenciar tenants e bypassar RLS (Row Level Security) quando atuar como administrador.
- **Isolamento Multi-Tenant:** Ao consultar dados no Backend, sempre filtre explicitamente por `tenant_id`, ex: `.eq('tenant_id', tenantId)`, mesmo usando a Service Role.
- **RLS (Row Level Security):** Certifique-se de que as tabelas no Supabase possuam políticas RLS configuradas para evitar acessos indesejados via frontend.

## Passos ao Criar um Novo Recurso (Exemplo: Webhook):
1. Crie os Use Cases na pasta `modules/<nome>/application/useCases/`.
2. Crie as chamadas de DB na pasta `modules/<nome>/infrastructure/`.
3. Crie o `<Nome>Controller.ts` na pasta `presentation/controllers/`.
4. Crie/Modifique a rota do Fastify em `routes/`.
5. Opcionalmente, crie o endpoint Serverless na pasta `api/` para suporte Vercel.
