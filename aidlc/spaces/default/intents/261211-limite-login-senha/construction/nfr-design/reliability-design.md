# Desenho de confiabilidade

## Falhas e respostas

| Falha | Resposta | Efeito nos contadores |
|---|---|---|
| Erro inesperado no login depois da reserva (por exemplo, falha do Argon2id) | 500 `INTERNAL_ERROR`, como hoje | a reserva é desfeita no `finally`; nada fica preso |
| Corpo inválido no login | 400, antes do limite | nenhuma reserva |
| Reinício do processo | tudo some, inclusive os contadores | os bloqueios acabam; as contas também somem (FR1.2 da tarefa anterior) |
| Tabela cheia de entradas travadas | o número novo conta só no global | as travas existentes continuam valendo |

## Decisões

- **Sem bloqueio permanente:** toda trava vence sozinha ao fim da janela (FR3.8). Não há comando para destravar e não é preciso reiniciar.
- **Liquidação garantida:** `settleLoginAttempt` roda num bloco `finally` e aceita cada ticket uma vez só. Liquidar duas vezes não muda nada, o que evita contagem negativa.
- **Liquidação atrasada:** o ticket guarda o `windowId` da entrada e da janela global que reservou. Uma liquidação só altera um contador se ele ainda for daquela janela, então uma tentativa antiga nunca altera uma janela nova (`security-design.md`, seção 1).
- **Contagem nunca negativa:** desfazer uma reserva nunca deixa `failures` abaixo de zero. Uma entrada que chega a zero falhas depois de um desfazer é apagada.
- **Falha fechada no login:** qualquer erro continua terminando sem sessão (desenho anterior). A reserva não muda isso.
- **Cadastro inalterado:** a validação nova roda antes do `await` do hash. Uma recusa não guarda nada, como hoje.
