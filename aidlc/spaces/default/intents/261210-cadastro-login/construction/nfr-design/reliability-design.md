# Desenho de confiabilidade

A aplicação não depende de serviço externo. As falhas possíveis são da biblioteca de hash, de um erro inesperado no código e do reinício do processo.

## Falhas e respostas

| Falha | Resposta | Efeito nos dados |
|---|---|---|
| `hash` falha no cadastro | 500 `INTERNAL_ERROR`, causa em `console.error` | nenhuma conta criada |
| `verify` falha no login (por exemplo, hash corrompido) | 500 `INTERNAL_ERROR` | nenhuma sessão criada; a sessão do cookie continua como estava |
| Geração do hash simulado falha na inicialização | o servidor não sobe: linha de erro sem segredos (`security-design.md`, seção 4) e saída com código diferente de zero | nenhuma |
| Sessão apagada enquanto o corpo da transferência é lido | 401 `UNAUTHENTICATED` na revalidação | nenhum saldo muda |
| Sorteio de número sem número livre em 1000 tentativas | 500 `INTERNAL_ERROR` | nenhuma conta criada |
| Erro inesperado em qualquer rota | 500 `INTERNAL_ERROR`, sem detalhes na resposta (regra atual) | a transferência continua atômica: nada muda antes de todas as verificações |
| Reinício do processo | tudo some, inclusive sessões (FR1.2) | a interface recebe 401 e volta ao login |

## Decisões

- **Falha fechada:** qualquer erro no login termina sem sessão. Um erro nunca é tratado como senha correta.
- **Cadastro em duas partes:** a validação de D8 roda primeiro. Depois vem o `await` do hash. Só então, num bloco síncrono, o servidor sorteia o número livre e grava a conta, o hash e o índice por número juntos. Se o hash falhar, nada foi gravado.
- **Erros assíncronos:** o Express 5 leva ao tratamento central de erros a rejeição de um handler `async`. Os handlers de cadastro e login são `async` e não precisam de `try/catch` próprio.
- **Transferência:** continua numa única função síncrona, sem `await` (FR6.5). A sessão é verificada no middleware e de novo, sem renovar, logo antes da função, no mesmo bloco síncrono (`security-design.md`, seção 3). A função recebe só o id da conta de origem.
- **Sem repetição automática:** nenhuma chamada de hash é repetida pelo servidor. A interface já reenvia a transferência com a mesma chave depois de falha de comunicação (FR6.6); cadastro e login não são reenviados sozinhos.

## Fora do escopo

Disjuntores, repetição com espera crescente, verificação de saúde e cópias de segurança: não há dependência remota nem dado persistente.
