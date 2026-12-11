# Resumo do código: limite de login, política de senha e nome do titular

Os passos 1 a 18 do plano aprovado foram construídos, e todas as caixas do plano estão marcadas. O trabalho está na branch `feature/limite-login-senha`, sem commit e sem push. Nenhuma dependência nova foi adicionada.

## Arquivos

### Criados
- `src/services/password-policy.ts` e `src/services/password-policy.test.ts`
- `src/services/holder-name-policy.ts` e `src/services/holder-name-policy.test.ts`
- `src/services/login-throttle.ts` e `src/services/login-throttle.test.ts`
- `public/holder-name-rules.js`
- `tests/web/holder-name-rules.test.js`

### Alterados
- Servidor: `src/errors/domain-error.ts`, `src/services/auth-service.ts`, `src/services/account-creation-service.ts` e `src/app.ts`.
- Interface: `public/password-rules.js`, `public/error-dialogs.js`, `public/app.js` e `public/index.html`.
- Roteiro: `scripts/concurrency-check.ts`, que agora usa a senha `frase de teste do caixa!`.
- Documentação: `docs/openapi.yaml` (versão 3.0.0), `README.md` e `docs/exemplos-curl.md` (pedido por FR5.2).
- Testes do servidor com casos novos e troca da senha de cadastro: `src/services/auth-service.test.ts`, `src/services/account-creation-service.test.ts` e `src/app.test.ts`.
- Testes do servidor em que só mudou a constante `PASSWORD` de cadastro: `src/services/account-service.test.ts`, `src/services/account-closing-service.test.ts`, `src/services/history-service.test.ts` e `src/services/transfer-service.test.ts`.
- Testes da interface: `tests/web/password-rules.test.js` e `tests/web/error-dialogs.test.js`.

### Apagados
Nenhum.

## Decisões de implementação
- **Limite (ADR-001):** `login-throttle.ts` reserva uma falha antes do Argon2id, e o `finally` do login confirma ou desfaz essa reserva. O ticket guarda o `windowId` de cada lado, para que uma liquidação atrasada nunca altere uma janela nova. A liquidação é idempotente.
- **Contador zerado:** quando uma reserva desfeita (`"error"` ou `"success"`) leva o contador a 0, a entrada é apagada. Assim a próxima janela começa de novo na primeira falha (A1).
- **Login:** `auth-service.ts` reserva antes de `getDummyHash`, de `findAccountByNumber` e de qualquer `verify`. A senha é normalizada em NFC e não passa pela regra de composição. As três falhas 401 usam o mesmo `invalidCredentials()`. `PASSWORD_PATTERN` e `FIXED_DUMMY_PASSWORD` saíram.
- **429:** o `errorHandler` grava `Retry-After`. O `no-store` vem do `noStore`, que já existia em `POST /session`. Nada de sessão é chamado, e a resposta não envia `Set-Cookie`.
- **Cadastro:** a ordem de D8 se mantém. O nome passa primeiro pela checagem de tamanho depois do `trim` e, em seguida, pela checagem de caracteres no texto original. A senha e a confirmação são normalizadas em NFC antes de validar, comparar e calcular o hash.
- **Interface:**
  - o login só confere que a senha não está vazia (E24);
  - a resposta 429 abre o cenário novo **E27**, com a mensagem de FR3.7, limpa a senha e devolve o foco ao número da conta;
  - o E11 mostra a mensagem dos caracteres de controle conforme `detail.reason`;
  - o texto de ajuda do campo de senha descreve a regra nova.

## Testes
| Comando (`unit-test-instructions.md`) | Resultado |
|---|---|
| Base do servidor, antes da mudança | 92 testes, 92 passando |
| Base da interface, antes da mudança | 78 testes, 78 passando |
| Servidor, depois da mudança (14 arquivos) | 163 testes, 163 passando |
| Interface, depois da mudança (12 arquivos) | 108 testes, 108 passando |
| `npm run build` | sem erros |
| `npm run lint` | sem avisos |

- **Testes novos:** 71 no servidor e 30 na interface.
- **Casos críticos do limite:** cada linha da tabela do plano tem um teste passando. São eles: a liquidação de ticket antigo, as reservas que atravessam o fim da janela por número e da janela global, o número sem entrada, a liquidação repetida, os 10 logins errados simultâneos, os 21 logins válidos simultâneos e a 429 sem `Set-Cookie` com a sessão existente intacta.
- **Login com senhas antigas:** os testes de login com senha antiga, curta ou sem símbolo continuam com essas senhas, e a conta é gravada por `addAccount(conta, await hashPassword(senha))`.
- **Separadores:** `U+2028` e `U+2029` têm testes próprios na senha e no nome, no servidor e na interface.

### Testes escritos e não executados nesta etapa
Nenhum. Todos os testes escritos foram rodados.

## Desvios do plano e observações
- **Ordem dos passos 8 e 9:** um teste NFD/NFC de `auth-service.test.ts` usa `createAccount` e só passou depois do Step 9. Com a suíte completa, ele passa.
- **`README.md`:** o arquivo não tem uma tabela de erros. Por isso a 429 ficou numa seção nova, "Limite de tentativas de login". O comando de testes do servidor listado no README também ganhou os três arquivos de teste novos.
- **Simulação em `src/app.test.ts`:** o objeto de resposta simulado ganhou `setHeader` e `headers`, para conferir `Retry-After` e `no-store`.
- **Não verificado nesta etapa:**
  - `docs/openapi.yaml` não foi validado por um parser, porque o projeto não tem biblioteca YAML e nenhuma foi instalada;
  - `public/app.js` passou em `node --check` e nos testes de marcação, mas ainda não foi testado no navegador. A verificação no navegador fica para Build and Test.
- **Formatação:**
  - `prettier --check` acusa quase todos os arquivos do projeto por causa do fim de linha CRLF. `--write` não foi rodado;
  - os arquivos novos usam LF, enquanto os existentes usam CRLF.
