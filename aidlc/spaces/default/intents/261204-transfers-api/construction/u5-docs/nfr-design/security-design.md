# Desenho de Segurança — U5 `u5-docs`

## Sources

- [security-requirements](../nfr-requirements/security-requirements.md): NFR1.16, NFR2.5, NFR3.6, NFR4.12, NFR5.11
- [tech-stack-decisions](../nfr-requirements/tech-stack-decisions.md): NFR6.14, NFR6.15, NFR7.5, NFR8.9, NFR9.3
- [rules](../functional-design/rules.md) e [functional-spec](../functional-design/functional-spec.md) de U5
- [contract-summary](../../../inception/contract-design/contract-summary.md): bloco OpenAPI de C1, C2 e C3

## Fronteira

A U5 não tem código de execução. O que ela protege é a exatidão do que ensina: o leitor copia os exemplos e confia na especificação. Por isso a fonte de verdade é o contrato aprovado, e os exemplos do README são executados contra a aplicação antes do checkpoint.

```mermaid
flowchart LR
  K["Contrato aprovado"] -->|"cópia mais a nota de BR1.4"| O["docs/openapi.yaml"]
  K --> R["README.md"]
  R -->|"exemplos executados"| A["Aplicação local em 127.0.0.1"]
```

Texto alternativo: o contrato vira a especificação, com só a nota de BR1.4 a mais; o README segue o contrato e seus exemplos são executados contra a aplicação local.

## Decisões

| Requisito | Desenho |
|---|---|
| NFR1.16 | Todos os exemplos usam `http://127.0.0.1:3000` e as contas de exemplo. O README abre com um aviso de que é uma simulação acadêmica local, com dados fictícios e sem dinheiro real. O campo `servers` da especificação fica como no contrato (`http://127.0.0.1:{port}`). |
| NFR2.5 | A especificação não ganha `securitySchemes` nem `security:`, e o README diz que não há login nesta versão. Nenhum exemplo envia `Authorization`. |
| NFR3.6 | Os corpos dos exemplos usam só `amountCents`, `balanceCents` e `initialBalanceCents` inteiros, e cada exemplo de valor mostra também o valor em reais num comentário (por exemplo, `2500` são R$ 25,00). A seção da interface web é a única que fala de valores digitados em reais. |
| NFR4.12 | A seção de idempotência mostra três pedidos em sequência: o primeiro com uma chave fixa de exemplo, o reenvio idêntico (mesmo 201 e mesmo corpo) e a mesma chave com outro valor (409 `IDEMPOTENCY_KEY_CONFLICT`); depois `GET /transfers` com uma transferência só dessa chave, contando com a aplicação recém-iniciada que o roteiro pede. A seção de testes aponta `npm run check:concurrency` com a aplicação no ar. |
| NFR5.11 | A especificação mantém `application/json` em todas as respostas, o esquema `Error` e as respostas reutilizáveis `RouteNotFound` e `InternalError`, sem mudança. |
| NFR6.14 | Dois arquivos novos: `README.md` na raiz e `docs/openapi.yaml`; nenhuma dependência nem gerador. |
| NFR6.15 | Os dois arquivos passam por `npx prettier --write` antes da verificação final. |
| NFR7.5 | Sem testes automatizados. A verificação é: subir a aplicação recém-iniciada, rodar o roteiro de curl do README em ordem, conferir status e trechos de corpo, e comparar `docs/openapi.yaml` com o bloco do contrato (só a frase de BR1.4 diferente). |
| NFR8.9 | O README mostra um exemplo da linha `Transferência concluída` que aparece no terminal do servidor e diz que recusas também aparecem lá. |
| NFR9.3 | A seção da interface cita as versões atuais do Chrome, do Firefox e do Edge e o uso só pelo teclado. |

## Exemplos em dois shells

Cada exemplo do README aparece em dois blocos: Bash (`curl` com o JSON entre aspas simples em `-d`) e PowerShell (`curl.exe`, com o JSON entre aspas simples enviado pela entrada padrão: `'{...}' | curl.exe ... -H "Content-Type: application/json" --data-binary '@-'`). Os dois blocos sempre enviam `Content-Type: application/json`. O envio pela entrada padrão funciona igual no PowerShell 5.1 e no 7, ao contrário de passar o JSON como argumento, cujas aspas internas o 5.1 e o 7.0 a 7.2 removem e o 7.3 ou mais novo mantém. Os JSON dos exemplos usam só caracteres ASCII (por exemplo `Teste Docs`), para não depender da codificação da entrada padrão do PowerShell 5.1. Para guardar o id da transferência criada, o Bash usa `jq` quando instalado ou a saída copiada da resposta, e o PowerShell pode usar `Invoke-RestMethod`, mostrado como alternativa.

## Assumptions & Open Questions

None.
