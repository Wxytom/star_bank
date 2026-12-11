# Desenho de desempenho

O ganho principal desta mudança é cortar verificações Argon2id inúteis. O resto do custo é pequeno e fica na memória.

## Orçamento

| Operação | Trabalho | Meta |
|---|---|---|
| Login recusado pelo limite (429) | uma limpeza do mapa e uma leitura | nenhum Argon2id; sem custo perceptível |
| Login com reserva | o mesmo de hoje: uma verificação Argon2id, mais a reserva e a liquidação | abaixo de 1 s na máquina local, como hoje |
| Cadastro | mais uma normalização NFC e uma expressão regular | sem custo perceptível |

## Decisões

- **O que a reserva garante e o que não garante** (ADR-001 de `security-design.md`):
  - **Garante:** dentro da mesma janela, há no máximo 20 verificações Argon2id em andamento no total e no máximo 5 por número, mesmo sob concorrência.
  - **Não garante entre janelas:** as reservas ainda em andamento de uma janela expirada deixam de contar na janela nova, que começa zerada. Na troca de janela, as reservas antigas ainda abertas e as novas podem estar em andamento ao mesmo tempo, e por isso não há um teto global de verificações simultâneas entre janelas. O impacto prático é baixo, porque o Argon2id leva menos de 1 segundo.
  - **Garante:** numa janela, as falhas confirmadas não passam de 5 por número nem de 20 no global.
  - **Não garante:** no máximo 20 verificações Argon2id por minuto. Toda tentativa que termina em sucesso ou em erro interno desfaz a reserva e libera a vaga. Logins corretos podem então verificar o hash mais de 20 vezes no mesmo minuto, e o mesmo vale por número.
  - **Logins corretos também podem receber 429:** a vaga é reservada antes do Argon2id, então logins corretos simultâneos podem receber 429 quando as 20 vagas globais estão ocupadas. O limite conta falhas confirmadas mais tentativas em andamento, e não só falhas confirmadas.
- **Limpeza barata:** como o mapa fica em ordem de início da janela, a limpeza para na primeira entrada válida. O custo dela é proporcional ao número de entradas vencidas, não ao tamanho da tabela.
- **Contagem de pontos de código:** `[...texto]` percorre no máximo 64 pontos de código no cadastro. No login a senha não é contada.
- **Argon2id inalterado:** parâmetros, pool de threads e hash simulado continuam como no desenho anterior.

## Verificação

- Teste com verificador espião em que a tentativa bloqueada não chama `verify`.
- Teste de concorrência com 10 logins simultâneos do mesmo número e senha errada, em que só 5 chamam `verify` e os outros 5 recebem 429.
- Teste com 21 logins corretos simultâneos de contas diferentes, em que o 21º recebe 429 enquanto os 20 primeiros estão em andamento. Quando eles terminam, as vagas voltam a estar livres.
