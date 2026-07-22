---
name: soberania-tenant
description: "Ativada ao criar queries de banco de dados, rotas, services ou controllers. Garante a soberania de dados (isolamento multitenant) impedindo o vazamento de informações entre empresas."
---

# Regra Absoluta: Soberania de Dados (Multitenant)

O sistema "Pulse Services" (código-fonte atual) é uma aplicação SaaS **multitenant** (várias empresas compartilham o mesmo banco de dados). 
A falha em isolar os dados é considerada uma **falha crítica de segurança e arquitetura**.

Sempre que você for ler, gravar, alterar ou deletar qualquer informação no banco de dados, você **OBRIGATORIAMENTE** deve aplicar o isolamento de tenant.

## 1. O que é Soberania de Dados?
Significa que um usuário logado **jamais** pode visualizar, modificar ou interagir com registros (dados) que pertençam a outra empresa (`tenant_id`). Tudo deve estar cercado pelo `tenant_id` atrelado ao token JWT daquele usuário.

## 2. Regras de Implementação

- **Extração Segura do Tenant:** Nas rotas e controllers, o `tenantId` sempre virá da autenticação (ex: `request.user.tenantId`). Nunca confie num `tenantId` enviado no corpo (`body`) ou URL (`params`/`query`) pelo cliente se ele puder ser manipulado. Use sempre o do JWT extraído pelo middleware `authenticate`.
- **Selects (Consultas):** Toda e qualquer consulta ao banco de dados no backend DEVE obrigatoriamente incluir a cláusula `.eq('tenant_id', tenantId)` caso esteja usando Supabase. Se for SQL puro, `WHERE tenant_id = X`.
- **Inserts (Criações):** Todo registro inserido no banco de dados DEVE forçar a injeção do `tenant_id`. Se você receber o payload do frontend, ignore o tenantId do payload e injete o `tenantId` que veio da sessão.
- **Updates / Deletes (Modificações):** Ao atualizar ou apagar qualquer linha, além do ID do recurso (ex: `.eq('id', resourceId)`), inclua SEMPRE a verificação do tenant: `.eq('tenant_id', tenantId)`. Isso previne ataques IDOR (Insecure Direct Object Reference).

## 3. Comportamento do Agente
Se você for solicitado a escrever um novo endpoint, serviço, caso de uso, ou repositório:
1. Inicie a função garantindo que o `tenantId` está sendo passado.
2. Certifique-se de aplicá-lo em **todas** as queries daquela função.
3. Se você ver um código existente vulnerável, avise o usuário e corrija a falta de `.eq('tenant_id', tenantId)`.
