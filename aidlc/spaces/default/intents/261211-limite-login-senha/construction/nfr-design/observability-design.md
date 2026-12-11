# Desenho de observabilidade

A prática da equipe continua: `console.log`, `console.warn` e `console.error`, sem biblioteca de log. A lista fechada de pontos de log do desenho anterior ganha só um código novo numa linha que já existe.

## Pontos de log que mudam

| Momento | Nível | Conteúdo | Muda? |
|---|---|---|---|
| Login recusado pelo limite | `warn` | `Login recusado {"code":"TOO_MANY_LOGIN_ATTEMPTS"}` | código novo na linha atual |
| Cadastro recusado por senha ou nome | `warn` | `Cadastro recusado {"code":"INVALID_PASSWORD"}` ou `{"code":"VALIDATION_ERROR"}` | não muda |

O módulo do limite não grava log nenhum: nem o número, nem a contagem, nem a abertura de janela.

## Regras

- O número informado, a senha, o nome enviado, o cookie e o `Retry-After` nunca entram em log (NFR5).
- O log de erro 500 continua só com `code`, `name` e `frames`.

## Verificação

- Teste unitário que captura `console.warn` numa recusa pelo limite e confere que a linha tem só o `code`, sem o número enviado.
- Revisão das linhas do servidor durante as verificações por HTTP do Build and Test.
