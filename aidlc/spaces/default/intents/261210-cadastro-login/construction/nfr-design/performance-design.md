# Desenho de desempenho

O custo novo desta mudança é o Argon2id no cadastro e no login. O resto continua em mapas na memória, como hoje.

## Orçamento

| Operação | Trabalho | Meta |
|---|---|---|
| Cadastro | 1 hash Argon2id | abaixo de 1 s na máquina local (NFR1) |
| Login, com sucesso ou falha | 1 verificação Argon2id | abaixo de 1 s na máquina local |
| Rota autenticada | 1 leitura de cookie e 1 busca num mapa | sem custo perceptível |
| Transferência | igual a hoje, mais a busca do destino por número num mapa | sem custo perceptível |

## Decisões

- **Hash fora do laço de eventos:** `argon2` roda `hash` e `verify` no pool de threads do libuv. O servidor continua atendendo outras requisições enquanto um hash roda.
- **Pool de threads:** fica no tamanho padrão do Node.js, 4 threads. Cada hash usa 19 MiB, então 4 hashes ao mesmo tempo usam cerca de 76 MiB. Isso basta para uso local e para o roteiro de concorrência.
- **Busca por número:** `account-service` mantém um mapa do número da conta para o id interno, preenchido no cadastro. A busca de destino e a transferência não percorrem a lista de contas.
- **Hash simulado:** gerado uma vez, na inicialização, antes de o servidor aceitar conexões, e reaproveitado. A subida do servidor fica um hash mais lenta, e nenhum login paga esse custo.
- **Revalidação da transferência:** uma busca a mais num mapa, sem custo perceptível.
- **Sem cache:** nenhuma resposta da API é guardada em cache, nem no servidor nem no navegador (`Cache-Control: no-store`, D2).

## Verificação

- O teste de NFR1 mede um hash com os parâmetros reais e confere que fica abaixo de 1 segundo.
- O roteiro de concorrência (`npm run check:concurrency`) mostra que os logins iniciais não atrasam as transferências depois.
