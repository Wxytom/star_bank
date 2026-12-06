# Desenho de Escalabilidade e Concorrência — U1 `u1-transfer-core`

## Sources

- [scalability-requirements](../nfr-requirements/scalability-requirements.md): NFR4.1, NFR4.3
- [rules](../functional-design/rules.md): BR2.4 a BR2.12
- [functional-spec](../functional-design/functional-spec.md): fluxo F4

## Decisões

| Requisito | Desenho |
|---|---|
| NFR4.1 | Depois da leitura do corpo e da validação de formato (passos 1 a 3), o serviço de transferência executa os passos 4, 5 e 6 numa única função síncrona: consulta a chave, faz as verificações do passo 5 e, se passar, gera o UUID e o `createdAt` da transferência e o próximo `insertionOrder`, e só então debita, credita, cria a transferência e registra a chave. Essa função não tem `await`, não chama nada assíncrono e não devolve o controle ao Node.js antes de terminar. Como o Node.js executa um trecho síncrono de cada vez, dois pedidos simultâneos com a mesma chave nova são tratados um depois do outro: o segundo já encontra a chave do primeiro. |
| NFR4.3 | Um único processo Node.js, iniciado por um único script; sem `cluster`, sem worker threads e sem várias instâncias. O estado em memória pertence a esse processo. |

```text
servico.transferir(pedidoValidado):      // síncrono, sem await
  registro = chaves.buscar(pedidoValidado.chave)
  se registro: devolver original ou conflito
  verificar passo 5 (ou lançar DomainError)
  gerar id, createdAt e insertionOrder
  debitar, creditar, criar Transfer, gravar registro da chave
  devolver Transfer
```

## Assumptions & Open Questions

None.
