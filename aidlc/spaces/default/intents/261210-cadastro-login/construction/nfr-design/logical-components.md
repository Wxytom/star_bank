# Componentes lógicos

Uma única aplicação Express, no mesmo processo e na mesma origem da interface. Os componentes abaixo são módulos dentro dela, nas camadas da equipe (rotas, serviços, modelos). Os nomes de arquivo são propostas; o plano de código fecha a lista.

## Inventário

| Componente | Proposta de arquivo | Responsabilidade | Dados que guarda |
|---|---|---|---|
| Hash de senha | `src/services/password-hasher.ts` (novo) | `PASSWORD_HASH_OPTIONS`, `initPasswordHasher`, `hashPassword`, `verifyPassword`, hash simulado | só o hash simulado |
| Sessões | `src/services/session-service.ts` (novo) | criar, `validateAndTouch`, `revalidate` sem renovar, apagar, limpar vencidas; relógio e gerador injetáveis | `sessions`, `sessionByAccount` |
| Peças HTTP de sessão | `src/http/session-middleware.ts` (novo) | `noStore`, `requireSession`, leitura do cookie (no máximo um `sb_session`) e escrita | nada |
| Inicialização | `src/server.ts` (alterado) | espera `initPasswordHasher()` antes de `app.listen`; sai com erro se falhar | nada |
| Contas | `src/services/account-service.ts` (alterado) | cadastro com número sorteado, índice por número, mapa de hashes separado, encerramento | contas, índice por número, hashes |
| Transferências | `src/services/transfer-service.ts` (alterado) | transferência síncrona a partir da conta da sessão, destino por número, chave por conta de origem | transferências, chaves |
| Log | `src/services/logger.ts` (alterado) | linhas de `observability-design.md` | nada |
| Rotas | `src/routes/` (alteradas e novas) | montar as peças na ordem de `security-design.md`, seção 3 | nada |
| Tratamento de erros | `src/app.ts` e `src/http/shared.ts` (alterados) | `{ error, code }`, cookie apagado em `UNAUTHENTICATED`, log de recusa, linha de erro 500 sem mensagem nem pilha bruta | nada |

## Dependências entre componentes

```mermaid
flowchart LR
  R["Rotas"] --> M["Peças HTTP de sessão"]
  M --> S["Sessões"]
  R --> A["Contas"]
  R --> T["Transferências"]
  A --> H["Hash de senha"]
  T --> A
  R --> L["Log"]
  T --> L
```

<!-- Text fallback: as rotas usam as peças HTTP de sessão, que usam o serviço de sessões; as rotas usam contas e transferências; contas usa o hash de senha; transferências usa contas; rotas e transferências usam o log. -->

- O serviço de sessões guarda só o id interno da conta e não importa `account-service`. As rotas juntam os dois.
- Só `account-service` lê o mapa de hashes, e só o login pede o hash de uma conta.

## Domínios de falha

Todos os componentes estão no mesmo processo, então uma falha que derruba o processo derruba todos e apaga a memória (FR1.2). Dentro do processo:
- uma falha do hash afeta só o cadastro ou o login em andamento (`reliability-design.md`);
- uma falha numa rota vira 500 e não afeta as outras requisições;
- a transferência continua atômica e não depende do hash.
