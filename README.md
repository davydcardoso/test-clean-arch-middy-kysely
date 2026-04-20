# Serverless Backend Base

Base arquitetural para um backend serverless em `Node.js + TypeScript` com `AWS Lambda`, `API Gateway HTTP API`, `Middy`, `Postgres` e `Kysely`.

## Arquitetura

O projeto combina:

- `Modular Monolith`
- `Ports and Adapters / Hexagonal`
- `Use Cases` explícitos
- `Composition Root / Bootstrap`
- `Infra` isolada por contratos

### Regras aplicadas

- O core não conhece AWS, Lambda, Middy, API Gateway ou detalhes de HTTP.
- `Kysely` fica isolado em `infra`.
- Tipos de banco não saem de `infra`.
- Os módulos `users` e `finance` são coesos e autocontidos.
- A borda HTTP usa contrato interno neutro (`HttpRequest` e `HttpResponse`).

## Estrutura

```txt
src/
  modules/
    users/
    finance/
  shared/
  bootstrap/
tests/
infra/
  sam/
```

## Módulos

### Users

- `POST /users`
- `GET /users`
- `GET /users/:id`
- `PUT /users/:id`
- `DELETE /users/:id`

### Finance

- `POST /finance/incomes`
- `POST /finance/expenses`
- `GET /finance/entries`
- `GET /finance/summary`

## Fluxo interno

1. O handler Lambda recebe o evento do API Gateway.
2. Middy executa middlewares de parse, correlação, auth e tratamento de erro.
3. O adapter converte o evento para `HttpRequest`.
4. O `HttpRouter` resolve a rota.
5. O controller valida a entrada com `Zod`.
6. O controller chama o use case.
7. O use case conversa com portas.
8. A infraestrutura implementa as portas com `Kysely`.

## Banco e migrações

Tabelas iniciais:

- `users`
- `finance_entries`

Scripts:

```bash
npm run migrate:up
npm run migrate:down
```

Variáveis esperadas estão em [.env.example](./.env.example).

## Desenvolvimento

Instalação:

```bash
npm install
```

Build:

```bash
npm run build
```

Typecheck:

```bash
npm run typecheck
```

Testes:

```bash
npm run test
```

Rodando local com SAM:

```bash
npm run build
npm run dev:api
```

Somente `users`:

```bash
npm run build
npm run dev:users
```

Somente `finance`:

```bash
npm run build
npm run dev:finance
```

## Deploy

Build SAM completo:

```bash
npm run sam:build
```

Build só do módulo `users`:

```bash
npm run sam:build:users
```

Build só do módulo `finance`:

```bash
npm run sam:build:finance
```

Deploy guiado:

```bash
npm run deploy
npm run deploy:users
npm run deploy:finance
```

## Observabilidade

A base já deixa preparado:

- `request id`
- `correlation id`
- logs estruturados
- tratamento centralizado de erros

## Testes incluídos

- unit test de `CreateUserUseCase`
- integration test de `KyselyUsersRepository`
- teste HTTP do fluxo de criação de usuário

## Evolução esperada

Pontos naturais para crescer sem romper a arquitetura:

- autenticação real via authorizer/JWT
- autorização por usuário
- módulos adicionais
- observabilidade externa
- filas/eventos assíncronos
- separação futura em múltiplos serviços
