# Requisitos de Segurança — U5 `u5-docs`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): NFR1 a NFR9, FR8.1, FR8.2
- [rules](../functional-design/rules.md): BR1.1 a BR1.8 de U5
- [contract-summary](../../../inception/contract-design/contract-summary.md): C1, C2 e C3
- Regras do projeto em `memory/project.md`: só dados fictícios, nada real, sem login, CORS nunca com `*`

## Contexto

U5 só cria dois arquivos de documentação (`README.md` e `docs/openapi.yaml`). Ela não muda o servidor nem a interface. O risco está no que a documentação ensina a fazer: um exemplo errado ou um dado sensível copiado pelo leitor.

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR1.16 | Todo exemplo da documentação usa só `127.0.0.1`, a porta local e as contas fictícias de exemplo; nenhum endereço externo, credencial, token ou dado real aparece. A documentação diz que a aplicação é local, sem dinheiro real. | Buscar `http` nos dois arquivos: toda ocorrência é `http://127.0.0.1`, `http://localhost` não aparece; revisão do texto. |
| NFR2.5 | A documentação não mostra cabeçalho de autenticação nem pede login, e diz que não há login nesta versão. | Buscar `Authorization`, `securitySchemes` e `security:` nos dois arquivos: nenhuma ocorrência. |
| NFR3.6 | Todo valor em dinheiro dos exemplos e da especificação está em centavos inteiros (`amountCents`, `balanceCents`, `initialBalanceCents`), e o README explica que `2500` são R$ 25,00. A única exceção é a seção da interface web, que explica a digitação em reais (`123,45`) na tela; a tela converte para centavos antes de chamar a API. | Revisão dos exemplos. |
| NFR4.12 | O README explica que a `Idempotency-Key` protege o reenvio e mostra que repetir com a mesma chave e os mesmos dados não cria outra transferência (BR1.7). Para a consistência com envios simultâneos, o README aponta o roteiro `npm run check:concurrency` de U1, que soma os saldos com `BigInt` (BR1.8). | Rodar o exemplo de reenvio e conferir `GET /transfers`; rodar `npm run check:concurrency` com a aplicação no ar. |
| NFR5.11 | A especificação declara `application/json` em todas as respostas da API e o formato de erro `{ error, code }`, como no contrato. | Comparação com o contrato. |

## Ameaças consideradas

| Ameaça | Tratamento |
|---|---|
| Leitor copia um exemplo que aponta para fora da máquina | NFR1.16: só `127.0.0.1` |
| Documentação diverge da API e induz a erro | BR1.1: cópia fiel do contrato; exemplos executados na verificação |
| Leitor entende que a aplicação serve para dinheiro real | NFR1.16: aviso de simulação acadêmica |

## Assumptions & Open Questions

None.
