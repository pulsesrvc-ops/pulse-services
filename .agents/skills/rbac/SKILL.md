---
name: rbac-avancado
description: Acionada ao criar novas funcionalidades, endpoints ou permissões. Força a inclusão de novas permissões no catálogo RBAC escalável (rbac_permissions).
---

# Diretrizes do Sistema de RBAC Escalável

O projeto utiliza um sistema de Role-Based Access Control (RBAC) totalmente dinâmico com suporte a Drag-and-Drop no Frontend e tabelas de mapeamento no Backend (Supabase).
É proibido voltar a utilizar colunas simples de string ou arrays soltos na tabela `users` (legado).

Sempre que você for desenvolver uma nova funcionalidade, CRUD, aba ou recurso de API, você deve obrigatoriamente integrar as permissões ao sistema de RBAC seguindo os passos abaixo:

## 1. Cadastro de Novas Permissões (Banco de Dados)
Se você estiver criando um módulo novo (ex: "Faturamento"), deve adicionar as permissões correspondentes na tabela `rbac_permissions`. 
- Isso pode ser feito gerando um arquivo de migração `.sql` ou instruindo o Supabase a inserir, por exemplo:
  ```sql
  INSERT INTO rbac_permissions (name, module, description) 
  VALUES ('invoice.view', 'Invoice', 'Visualizar o faturamento'), ('invoice.edit', 'Invoice', 'Editar ou pagar faturas');
  ```
- **NUNCA** codifique permissões de forma rígida (hardcoded) (ex: `if (user.role === 'admin')`). Use sempre as tabelas do RBAC.

## 2. Validação nas Rotas (Backend)
Quando um endpoint da API (`server/src/routes/...`) requer autorização, você deve:
- Injetar o middleware ou função que verifica as permissões através do UseCase de RBAC (`server/src/modules/rbac/application/useCases/RbacUseCases.ts`).
- Validar se o usuário possui a permissão específica (ex: `flows.edit`), que pode estar vinculada diretamente ao usuário (Tabela `rbac_user_permissions`) ou herdada de um perfil (Tabela `rbac_user_roles` -> `rbac_roles` -> `rbac_role_permissions`).

## 3. Gestão de Permissões no Frontend
A gestão visual das permissões é feita através da aba **Perfis e Acessos** (`web/src/app/settings/roles/page.tsx`), utilizando a biblioteca `@dnd-kit/core`.
- Não reescreva ou crie telas isoladas para dar permissão a usuários; utilize a estrutura existente do RBAC Drag-and-Drop.
- Se for adicionar um controle no usuário, utilize os endpoints do `RbacController` (como `PUT /api/rbac/users/:userId`) para setar `roles` e `customPermissions`.
