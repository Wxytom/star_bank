# Desenho de observabilidade

A prática da equipe continua: `console.log`, `console.warn` e `console.error`, sem biblioteca de log, métricas ou rastreamento. Esta etapa fecha a lista de pontos de log, para cumprir NFR5 e FR5.2.

## Pontos de log

| Momento | Nível | Conteúdo, campos fechados | Muda? |
|---|---|---|---|
| Servidor iniciado | `log` | endereço e porta | não |
| Transferência concluída | `log` | `id` da transferência e `amountCents` | sim: deixa de gravar os UUIDs das contas, como a recusa (D5) |
| Transferência recusada | `warn` | `code` e `amountCents` (ou `null`) | sim: D5 |
| Cadastro recusado | `warn` | `code` | novo |
| Login recusado | `warn` | `code` | novo |
| Erro inesperado (500), em rota ou na inicialização | `error` | `code`, `name` e `frames`, sem a mensagem do erro (`security-design.md`, seção 4) | sim: deixa de gravar a mensagem e a pilha bruta |

Cadastro, login e saída com sucesso não geram log.

## Regras

- Cada linha monta um objeto com os campos da tabela e nada mais. Nunca se registra o corpo do pedido, um cabeçalho, o cookie ou `res.locals`.
- Nunca entram em log: senha, confirmação, hash, identificador de sessão, `Idempotency-Key`, número completo de conta e UUID de conta (`security-design.md`, seção 4).
- A linha de um erro 500 nunca leva a mensagem do erro, `error.cause`, o corpo, os cabeçalhos nem a URL completa. Da pilha entram só as linhas `at ...` no formato aceito (`security-design.md`, seção 4).

## Verificação

- Teste unitário que captura `console.warn` numa recusa de transferência e confere que a linha tem só `code` e `amountCents`, sem o número de destino, a chave ou o cookie enviados (D5).
- Teste unitário que captura `console.warn` num login recusado e num cadastro recusado e confere que a linha tem só `code`, sem a senha nem o número enviados.
- Teste unitário que lança, numa rota de teste, um erro cuja mensagem contém uma senha e um hash fictícios, captura `console.error` e confere que nenhum dos dois aparece (`security-design.md`, seção 6).
- Revisão dos pontos de log contra esta tabela no Build and Test.
