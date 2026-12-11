# Componentes lógicos

Os componentes são módulos dentro da aplicação Express atual, nas camadas da equipe. Os nomes de arquivo são propostas; o plano de código fecha a lista.

## Inventário

| Componente | Proposta de arquivo | Responsabilidade | Dados que guarda |
|---|---|---|---|
| Limite de login | `src/services/login-throttle.ts` (novo) | reserva, liquidação, janelas, limpeza, capacidade sem evicção de travas, `Retry-After`; relógio e capacidade injetáveis | `byNumber`, contador global |
| Política de senha | `src/services/password-policy.ts` (novo) | `normalizePassword` e `isValidRegistrationPassword` | nada |
| Regra do nome | `src/services/holder-name-policy.ts` (novo) | `hasForbiddenCharacters` | nada |
| Login | `src/services/auth-service.ts` (alterado) | reserva no início, NFC, D3 sem a regra de composição, liquidação no `finally` | nada |
| Cadastro | `src/services/account-creation-service.ts` (alterado) | regra nova da senha e do nome, hash da senha normalizada | nada |
| Erros | `src/errors/domain-error.ts` (alterado) | `TOO_MANY_LOGIN_ATTEMPTS: 429`, `TooManyLoginAttemptsError` | nada |
| Tratamento de erros | `src/app.ts` (alterado) | `Retry-After` na 429 | nada |
| Regras na interface | `public/password-rules.js` (alterado) e `public/holder-name-rules.js` (novo) | mesma regra de senha e de nome | nada |
| Popups | `public/error-dialogs.js` e `public/app.js` (alterados) | mensagem nova da senha e popup da 429 com foco no número | nada |

## Dependências

```mermaid
flowchart LR
  C["session-controller"] --> A["auth-service"]
  A --> T["login-throttle"]
  A --> P["password-policy"]
  A --> H["password-hasher"]
  R["account-creation-service"] --> P
  R --> N["holder-name-policy"]
  E["app.ts errorHandler"] --> X["TooManyLoginAttemptsError"]
```

<!-- Text fallback: o controlador de sessão chama auth-service, que usa login-throttle, password-policy e password-hasher; account-creation-service usa password-policy e holder-name-policy; o errorHandler de app.ts reconhece TooManyLoginAttemptsError para gravar Retry-After. -->

- `login-throttle` não conhece contas nem sessões: recebe só o texto do número.
- `password-policy` e `holder-name-policy` são funções puras, sem estado.

## Domínios de falha

Todos os componentes estão no mesmo processo. Uma falha no limite durante o login vira 500 e desfaz a reserva (`reliability-design.md`). As outras rotas não usam o limite.
