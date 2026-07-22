# Regras de Arquitetura do Workspace

Bem-vindo às regras do agente para o projeto Pulse Services.
Sempre que você for modificar a API, adicionar um novo CRUD, criar uma nova funcionalidade ou escrever novos endpoints, **Siga Estritamente as Regras Abaixo**.

## 0. LEITURA OBRIGATÓRIA E SKILLS
- **ANTES DE FAZER QUALQUER CÓDIGO**, você deve **SEMPRE e OBRIGATORIAMENTE** consultar as instruções contidas neste arquivo (`AGENTS.md`) e verificar todas as skills disponíveis em `.agents/skills/`.
- **NOTIFICAÇÃO DE SKILL ATIVA:** Sempre que você (o Agente) for acionar/utilizar o conhecimento de uma das skills abaixo, você **DEVE** exibir uma mensagem explícita no início da sua resposta informando ao usuário qual skill está sendo ativada (ex: `⚙️ Ativando skill: [nome-da-skill]...`).
- O acionamento da skill `arquitetura-agnostica` é mandatório para rotas e backend.
- O acionamento da skill `rbac-avancado` é mandatório para permissões.
- O acionamento da skill `soberania-tenant` é **OBRIGATÓRIO** para qualquer manipulação de dados (queries, leitura, escrita) para impedir vazamento de dados entre empresas (multitenancy).

## Arquitetura Hexagonal (Clean Architecture)

O backend suporta execução em Serverless (Vercel) e Backend Dedicado (Express/Fastify).
Para garantir essa flexibilidade, as seguintes regras devem ser cumpridas:

1. **PROIBIDO ACOPLAMENTO NO DOMÍNIO/APLICAÇÃO:**
   - Nenhum arquivo dentro das pastas `src/modules/*` ou `src/domain/*` pode importar ou referenciar tipos do Express (`Request`, `Response`), Fastify (`FastifyRequest`, `FastifyReply`), Vercel (`VercelRequest`, `VercelResponse`), ou referenciar variáveis globais/Headers HTTP.
   - Use Cases devem receber apenas plain Javascript Objects (`DTOs`) ou primitivos e retornar valores puros (objetos, arrays) ou dar throw em Errors.

2. **USO DE CONTROLLERS (Agnósticos a Framework):**
   - Os arquivos em `src/presentation/controllers/` são responsáveis por receber os dados puros extraídos da requisição e acionar o Use Case.
   - Um Controller deve receber uma requisição estruturada (ex: `{ tenantId: string, body: any, params: any, query: any }`) e retornar uma resposta no formato `{ statusCode: number, data: any }`.
   - Controllers **não** devem chamar `.send()`, `.json()`, ou interagir com o objeto `res`.

3. **ADAPTADORES (Entrypoints):**
   - Os arquivos de rota (ex: `src/routes/*.ts`) ou Serverless Functions (`api/*.ts`) devem atuar **apenas como adaptadores**.
   - Eles extraem os dados do Request HTTP (seja Fastify ou Vercel), passam para o Controller e, com a resposta, enviam os dados HTTP correspondentes.

4. **BANCO DE DADOS EM SERVERLESS E SUPABASE:**
   - Para Serverless, mantenha a comunicação com o banco através da API Rest do Supabase (para evitar problemas de connection pool), usando os Repositories dentro de `src/modules/.../infrastructure`.
   - **Frontend:** Acessa usando APENAS a chave pública (`NEXT_PUBLIC_SUPABASE_ANON_KEY`). Nunca use a Service Role.
   - **Backend:** Usa a `SUPABASE_SERVICE_ROLE_KEY` para garantir privilégios, mas DEVE OBRIGATORIAMENTE filtrar tudo por `tenant_id` nas consultas (`.eq('tenant_id', tenantId)`).

