# Resultados do build e dos testes

Execução em 2026-12-11, na branch `feature/limite-login-senha`, Windows, PowerShell 5.1, Node.js 26.14.0 (o projeto pede 22 ou mais novo).

## Build

| Comando | Saída | Resultado |
|---|---|---|
| `npm run build` | `tsc` sem mensagens | código 0, sucesso |
| `npm run lint` | `eslint .` sem mensagens | código 0, sem avisos |

## Testes unitários

Os comandos são os de `construction/code-generation/unit-test-instructions.md`, cada um rodado uma vez.

| Comando | Total | Passaram | Falharam | Ignorados |
|---|---|---|---|---|
| Servidor: `node --import tsx --test` com 14 arquivos (inclui `password-policy`, `holder-name-policy` e `login-throttle`) | 163 | 163 | 0 | 0 |
| Interface: `node --test` com 12 arquivos (inclui `holder-name-rules`) | 108 | 108 | 0 | 0 |

A base antes da mudança, registrada na Geração de Código, era de 92 testes no servidor e 78 na interface, todos passando. Nenhum teste anterior quebrou.

Cobertura: não medida. O projeto não tem ferramenta de cobertura nem meta de cobertura.

### Casos críticos confirmados na saída

- `login-throttle`: casos de ticket antigo, reserva que atravessa o fim da janela por número, reserva que atravessa o fim da janela global, ticket sem entrada de número, liquidação repetida, travas preservadas com a tabela cheia e evicção da entrada mais antiga não travada.
- `auth-service`: "10 logins simultâneos errados do mesmo número: só 5 chamam verify", "21 logins válidos simultâneos: o 21º recebe 429; as vagas voltam depois", "liquidação de ticket antigo: o erro atrasado não mexe na janela nova", e os testes de senha antiga, curta e sem símbolo verificadas contra o hash.
- `app`: "a 429 não tem Set-Cookie e não mexe na sessão existente" e "com o limite travado, um corpo inválido continua recebendo 400 e não conta como falha".
- `password-policy`, `password-rules`, `holder-name-policy` e `holder-name-rules`: testes próprios de `U+2028` e `U+2029`.
- `password-hasher`: Argon2id com m=19456, t=2, p=1 e salt de 16 bytes, abaixo de 1 s (parâmetros sem mudança).

## Verificação HTTP com a aplicação rodando

Servidor `npm run dev` em `http://127.0.0.1:3000`, recém-iniciado, com um roteiro Node temporário que usa `fetch` (`scripts/tmp-http-check.mjs`, apagado depois). Resultado: 25 de 25 verificações OK.

| Verificação | Resultado |
|---|---|
| cadastro com `frase de teste do caixa!` | 201 |
| cadastro com `Teste123Senha4` | 400 `INVALID_PASSWORD`, mensagem de FR1.7 |
| nome com quebra de linha / com `U+2028` | 400 `VALIDATION_ERROR`, mensagem de FR4.2 |
| senha com `U+2029` | 400 `INVALID_PASSWORD` |
| login correto | 200, `no-store`, um `Set-Cookie` |
| senha curta sem símbolo no login | 401 `INVALID_CREDENTIALS` |
| 5 falhas no mesmo número | 5 × 401 idênticos com `no-store` |
| 6ª tentativa com a senha certa | 429 `TOO_MANY_LOGIN_ATTEMPTS`, mensagem do contrato, `Retry-After: 900`, `no-store`, sem `Set-Cookie` |
| número travado com corpo sem `password` / JSON inválido | 400 `VALIDATION_ERROR` / 400 `INVALID_JSON` |
| número inexistente com 5 falhas | 429 com o mesmo corpo; `Retry-After` 900 nos dois |
| 20 falhas globais no minuto | login correto de outra conta e número fora do formato: 429, `Retry-After: 60`, `no-store`, sem `Set-Cookie` |
| 61 s depois | login correto volta a dar 200 com `Set-Cookie` |
| número A, ainda na janela de 15 min | continua com 429 (`Retry-After: 839`) |

Log do servidor no período: só linhas `Cadastro recusado {"code":"..."}` e `Login recusado {"code":"..."}` (inclusive `{"code":"TOO_MANY_LOGIN_ATTEMPTS"}`), sem número, senha nem cookie.

A volta do número ao normal depois dos 15 minutos não foi esperada em tempo real. Ela é coberta pelo teste com relógio simulado "a 5ª falha trava o número; a 6ª é recusada; aos 15 minutos volta".

## Roteiro de concorrência

`npm run check:concurrency` com o servidor rodando: soma dos saldos igual (300000 antes e depois), nenhum saldo negativo, 100 de 100 respostas 201 e 100 transferências novas no extrato.

## Verificação no navegador real

Microsoft Edge headless (motor Chromium), controlado pelo protocolo DevTools com um roteiro Node temporário (`scripts/tmp-browser-check.mjs`, apagado depois, com o perfil temporário também apagado). Resultado: 11 de 11 verificações OK.

- texto de ajuda da senha: "De 12 a 64 caracteres, com pelo menos um símbolo como ! ? . , @ ou #. Espaços e acentos são permitidos.";
- senha antiga no cadastro: popup E22 com a mensagem nova, foco volta a `register-password`;
- nome com tabulação: popup E11 com a mensagem dos caracteres de controle, foco volta a `holder-name`;
- cadastro com senha da regra nova: aceito, sem popup de erro;
- login com número travado: popup E27 "Muitas tentativas de entrar. Aguarde alguns minutos e tente de novo.", foco em `login-number`, senha limpa;
- senha curta sem símbolo no login: vai ao servidor e recebe E24 "Número da conta ou senha inválidos.";
- login correto: entra, sem popup.

## Falhas

Nenhuma.

## Arquivos temporários

`scripts/tmp-http-check.mjs`, `scripts/tmp-browser-check.mjs` e o perfil temporário do Edge foram apagados. `git status` não mostra nenhum arquivo deles.
