# Requisitos de Escalabilidade — U1 `u1-transfer-core`

## Sources

- [requirements](../../../inception/requirements-analysis/requirements.md): NFR1, NFR4, FR2.7, FR6.2
- [rules](../functional-design/rules.md): BR2.4, BR2.12
- Resposta Q6 em `nfr-requirements-questions.md` [Q6]

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR4.1 | A verificação da `Idempotency-Key` (passo 4 de FR2.9), as verificações do passo 5 e a operação atômica (passo 6) rodam num único trecho síncrono, sem nenhuma espera no meio. Dois pedidos simultâneos com a mesma chave nova criam uma só transferência; o segundo recebe a resposta original ou 409. Não há trava extra. [Q6] | Revisão do código do serviço de transferência (nenhum `await` entre o passo 4 e o fim do passo 6); enviar dois pedidos simultâneos com a mesma chave e conferir uma só transferência em `GET /transfers`. |
| NFR4.3 | A aplicação roda num único processo Node.js, sem cluster e sem várias instâncias; é isso que garante a atomicidade de NFR4.1 e de FR2.7. | Revisão dos scripts de execução. |

## Fora do escopo

- Escalar para várias instâncias, filas ou banco de dados.
- Crescimento de dados além de uma sessão local: tudo volta às contas de exemplo ao reiniciar (FR6.2).

## Assumptions & Open Questions

None.
